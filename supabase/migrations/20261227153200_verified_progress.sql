-- Server-owned verified XP. Practice progress remains private/unverified.
begin;
create table public.atelier_verified_catalog (
  quest_id text primary key check (quest_id ~ '^(apt-[0-9]{2}|(c|cpp)-([0-9]{2}|boss))$'),
  path text not null check (path in ('aptitude','c','cpp')),
  position integer not null check(position between 1 and 1000),
  title text not null check(length(title) between 1 and 160),
  xp integer not null check(xp between 1 and 1000),
  revision text not null check(revision ~ '^[0-9a-f]{64}$'),
  unique(path,position)
);
create table public.atelier_verified_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  alias text not null unique default ('Learner ' || substr(gen_random_uuid()::text,1,8)),
  minute_start timestamptz not null default date_trunc('minute',clock_timestamp()),
  reads integer not null default 0 check(reads between 0 and 30),
  starts integer not null default 0 check(starts between 0 and 10),
  submits integer not null default 0 check(submits between 0 and 15)
);
create table public.atelier_verified_attempts (
  attempt_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.atelier_verified_users(user_id) on delete cascade,
  quest_id text not null references public.atelier_verified_catalog(quest_id),
  xp integer not null check(xp between 1 and 1000),
  revision text not null,
  questions jsonb not null check(jsonb_typeof(questions)='array'),
  expected jsonb not null check(jsonb_typeof(expected)='object'),
  created_at timestamptz not null,
  expires_at timestamptz not null check(expires_at>created_at),
  consumed_at timestamptz,
  passed boolean,
  check ((consumed_at is null and passed is null) or (consumed_at is not null and passed is not null))
);
create index atelier_verified_attempts_owner_quest on public.atelier_verified_attempts(user_id,quest_id,created_at desc);
create index atelier_verified_attempts_owner_created on public.atelier_verified_attempts(user_id,created_at desc);
create table public.atelier_verified_awards (
  user_id uuid not null references public.atelier_verified_users(user_id) on delete cascade,
  quest_id text not null references public.atelier_verified_catalog(quest_id),
  attempt_id uuid not null unique references public.atelier_verified_attempts(attempt_id) on delete cascade,
  xp integer not null check(xp between 1 and 1000),
  awarded_at timestamptz not null default clock_timestamp(),
  primary key(user_id,quest_id)
);
alter table public.atelier_verified_catalog enable row level security;
alter table public.atelier_verified_users enable row level security;
alter table public.atelier_verified_attempts enable row level security;
alter table public.atelier_verified_awards enable row level security;
revoke all on table public.atelier_verified_catalog,public.atelier_verified_users,public.atelier_verified_attempts,public.atelier_verified_awards from public,anon,authenticated,service_role;

-- Serialize every operation per user (not per edge worker) and bound request counters.
create function public.atelier_verified_lock(p_user_id uuid,p_operation text)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
declare v_row public.atelier_verified_users%rowtype; v_minute timestamptz;
begin
  insert into public.atelier_verified_users(user_id) values(p_user_id) on conflict(user_id) do nothing;
  select * into strict v_row from public.atelier_verified_users where user_id=p_user_id for update;
  v_minute:=date_trunc('minute',clock_timestamp());
  if v_row.minute_start<>v_minute then
    v_row.minute_start:=v_minute;v_row.reads:=0;v_row.starts:=0;v_row.submits:=0;
  end if;
  if p_operation='read' then
    if v_row.reads>=30 then return false;end if;v_row.reads:=v_row.reads+1;
  elsif p_operation='start' then
    if v_row.starts>=10 then return false;end if;v_row.starts:=v_row.starts+1;
  elsif p_operation='submit' then
    if v_row.submits>=15 then return false;end if;v_row.submits:=v_row.submits+1;
  else raise exception 'Invalid operation';
  end if;
  update public.atelier_verified_users set minute_start=v_row.minute_start,reads=v_row.reads,starts=v_row.starts,submits=v_row.submits where user_id=p_user_id;
  return true;
end $$;

create function public.atelier_verified_next(p_user_id uuid,p_path text)
returns text language sql stable set search_path=pg_catalog as $$
select c.quest_id from public.atelier_verified_catalog c
where c.path=p_path and not exists(select 1 from public.atelier_verified_awards a where a.user_id=p_user_id and a.quest_id=c.quest_id)
order by c.position limit 1;
$$;
create function public.atelier_verified_snapshot(p_user_id uuid)
returns jsonb language sql stable set search_path=pg_catalog as $$
select jsonb_build_object(
  'verifiedXp',coalesce((select sum(xp) from public.atelier_verified_awards where user_id=p_user_id),0),
  'completedQuestIds',coalesce((select jsonb_agg(quest_id order by awarded_at,quest_id) from public.atelier_verified_awards where user_id=p_user_id),'[]'::jsonb),
  'nextQuestByPath',jsonb_build_object('aptitude',public.atelier_verified_next(p_user_id,'aptitude'),'c',public.atelier_verified_next(p_user_id,'c'),'cpp',public.atelier_verified_next(p_user_id,'cpp'))
);
$$;

create function public.atelier_verified_status(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
begin
  if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429,'error','Slow down and try again.');end if;
  return public.atelier_verified_snapshot(p_user_id);
end $$;

-- Questions and expected values arrive ONLY from the server-only catalog, never
-- directly from a browser. The public response is reconstructed without keys.
create function public.atelier_verified_start(p_user_id uuid,p_path text,p_quest_id text,p_revision text,p_questions jsonb,p_expected jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  v_catalog public.atelier_verified_catalog%rowtype;
  v_attempt public.atelier_verified_attempts%rowtype;
  v_now timestamptz;
  v_questions jsonb;
  v_q jsonb;
  v_e jsonb;
  v_id text;
  v_count integer;
begin
  if not public.atelier_verified_lock(p_user_id,'start') then return jsonb_build_object('status',429,'error','Too many starts. Wait a minute.');end if;
  v_now:=clock_timestamp();
  if p_path not in ('aptitude','c','cpp') or p_quest_id is distinct from public.atelier_verified_next(p_user_id,p_path) then
    return jsonb_build_object('status',409,'error','Only the next verified quest can be started.');
  end if;
  select * into v_catalog from public.atelier_verified_catalog where quest_id=p_quest_id and path=p_path;
  if not found then return jsonb_build_object('status',409,'error','No verified quest is available.');end if;
  select * into v_attempt from public.atelier_verified_attempts where user_id=p_user_id and quest_id=p_quest_id and consumed_at is null and expires_at>v_now order by created_at desc limit 1;
  if found then
    return jsonb_build_object('attemptId',v_attempt.attempt_id,'questId',v_attempt.quest_id,'title',v_catalog.title,'expiresAt',v_attempt.expires_at,'questions',v_attempt.questions);
  end if;
  if p_revision is distinct from v_catalog.revision then return jsonb_build_object('status',503,'error','Verified catalog is updating.');end if;
  if (select count(*) from public.atelier_verified_attempts where user_id=p_user_id and created_at>v_now-interval '1 day')>=60 then
    return jsonb_build_object('status',429,'error','Daily verified attempt limit reached.');
  end if;
  if jsonb_typeof(p_questions) is distinct from 'array' or jsonb_typeof(p_expected) is distinct from 'object' then
    return jsonb_build_object('status',503,'error','Verified catalog unavailable.');
  end if;
  v_count:=jsonb_array_length(p_questions);
  if v_count not between 1 and 10 or (select count(*) from jsonb_object_keys(p_expected))<>v_count or length(p_questions::text)>48000 or length(p_expected::text)>24000 then
    return jsonb_build_object('status',503,'error','Verified catalog unavailable.');
  end if;
  v_questions:='[]'::jsonb;
  for v_q in select value from jsonb_array_elements(p_questions) loop
    v_id:=v_q->>'id';v_e:=p_expected->v_id;
    if jsonb_typeof(v_q) is distinct from 'object' or v_id is null or v_id !~ '^[0-9a-f-]{36}$' or
       jsonb_typeof(v_q->'description') is distinct from 'string' or length(v_q->>'description') not between 1 and 10000 or
       (v_q->>'kind') not in ('choice','text','number') or jsonb_typeof(v_e) is distinct from 'object' or
       (v_e->>'kind') is distinct from (v_q->>'kind') or jsonb_typeof(v_e->'expected') is distinct from 'string' or length(v_e->>'expected')>1024 or
       exists(select 1 from jsonb_array_elements(v_questions) x where x->>'id'=v_id) then
      return jsonb_build_object('status',503,'error','Verified catalog unavailable.');
    end if;
    if v_q->>'kind'='choice' then
      if jsonb_typeof(v_q->'choices') is distinct from 'array' then return jsonb_build_object('status',503,'error','Verified catalog unavailable.');end if;
      if jsonb_array_length(v_q->'choices') not between 2 and 12 or
         exists(select 1 from jsonb_array_elements(v_q->'choices') x where jsonb_typeof(x)<>'string' or length(x#>>'{}')>1024) or
         (select count(distinct x) from jsonb_array_elements(v_q->'choices') x)<>jsonb_array_length(v_q->'choices') or
         not (v_q->'choices' ? (v_e->>'expected')) then
        return jsonb_build_object('status',503,'error','Verified catalog unavailable.');
      end if;
    end if;
    v_questions:=v_questions||jsonb_build_array(jsonb_build_object('id',v_id,'description',v_q->>'description','kind',v_q->>'kind')||
      case when v_q->>'kind'='choice' then jsonb_build_object('choices',v_q->'choices') else '{}'::jsonb end);
  end loop;
  -- At most 30 days of non-awarded attempts are retained; awarded evidence stays.
  delete from public.atelier_verified_attempts t where user_id=p_user_id and expires_at<v_now-interval '30 days'
    and not exists(select 1 from public.atelier_verified_awards a where a.attempt_id=t.attempt_id);
  insert into public.atelier_verified_attempts(user_id,quest_id,xp,revision,questions,expected,created_at,expires_at)
    values(p_user_id,p_quest_id,v_catalog.xp,v_catalog.revision,v_questions,p_expected,v_now,v_now+interval '20 minutes')
    returning * into v_attempt;
  return jsonb_build_object('attemptId',v_attempt.attempt_id,'questId',v_attempt.quest_id,'title',v_catalog.title,'expiresAt',v_attempt.expires_at,'questions',v_attempt.questions);
end $$;

create function public.atelier_verified_submit(p_user_id uuid,p_attempt_id uuid,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  v_attempt public.atelier_verified_attempts%rowtype;
  v_q record;
  v_actual text;
  v_expected text;
  v_kind text;
  v_pass boolean:=true;
  v_award integer:=0;
  v_now timestamptz;
begin
  if not public.atelier_verified_lock(p_user_id,'submit') then return jsonb_build_object('status',429,'error','Too many submissions. Wait a minute.');end if;
  v_now:=clock_timestamp();
  select * into v_attempt from public.atelier_verified_attempts where attempt_id=p_attempt_id and user_id=p_user_id for update;
  if not found then return jsonb_build_object('status',404,'error','Verified attempt not found.');end if;
  -- Replay is read-only: return old outcome, never award again.
  if v_attempt.consumed_at is not null then
    return public.atelier_verified_snapshot(p_user_id)||jsonb_build_object('passed',v_attempt.passed,'earnedXp',0);
  end if;
  if v_attempt.expires_at<=v_now then return jsonb_build_object('status',410,'error','Verified attempt expired. Start a new attempt.');end if;
  if jsonb_typeof(p_answers) is distinct from 'object' then return jsonb_build_object('status',400,'error','Invalid answer map.');end if;
  if length(p_answers::text)>16384 or (select count(*) from jsonb_object_keys(p_answers))<>(select count(*) from jsonb_object_keys(v_attempt.expected)) then
    return jsonb_build_object('status',400,'error','Answer every question exactly once.');
  end if;
  for v_q in select key,value from jsonb_each(v_attempt.expected) loop
    if jsonb_typeof(p_answers->v_q.key) is distinct from 'string' or length(p_answers->>v_q.key)>1024 then
      return jsonb_build_object('status',400,'error','Answer every question exactly once.');
    end if;
    v_actual:=p_answers->>v_q.key;v_expected:=v_q.value->>'expected';v_kind:=v_q.value->>'kind';
    if v_kind='choice' then
      v_pass:=v_pass and (v_actual=v_expected);
    elsif v_kind='text' then
      v_pass:=v_pass and (regexp_replace(replace(v_actual,E'\r\n',E'\n'),E'\n$','')=regexp_replace(replace(v_expected,E'\r\n',E'\n'),E'\n$',''));
    elsif v_kind='number' then
      -- Bounded exact decimal comparison; no exponent, NaN, rounding, or float.
      if btrim(v_actual) ~ '^[+-]?([0-9]+(\.[0-9]+)?|\.[0-9]+)$' and btrim(v_expected) ~ '^[+-]?([0-9]+(\.[0-9]+)?|\.[0-9]+)$' then
        v_pass:=v_pass and (btrim(v_actual)::numeric=btrim(v_expected)::numeric);
      else v_pass:=false;end if;
    else v_pass:=false;
    end if;
  end loop;
  -- The owner row lock makes the check, attempt consumption and unique award one transaction.
  if v_pass then
    if v_attempt.quest_id=public.atelier_verified_next(p_user_id,(select path from public.atelier_verified_catalog where quest_id=v_attempt.quest_id)) then
      insert into public.atelier_verified_awards(user_id,quest_id,attempt_id,xp)
        values(p_user_id,v_attempt.quest_id,v_attempt.attempt_id,v_attempt.xp)
        on conflict(user_id,quest_id) do nothing returning xp into v_award;
      v_award:=coalesce(v_award,0);
    elsif not exists(select 1 from public.atelier_verified_awards where user_id=p_user_id and quest_id=v_attempt.quest_id) then
      return jsonb_build_object('status',409,'error','Verified quest sequence changed. Start again.');
    end if;
  end if;
  update public.atelier_verified_attempts set consumed_at=v_now,passed=v_pass where attempt_id=p_attempt_id;
  return public.atelier_verified_snapshot(p_user_id)||jsonb_build_object('passed',v_pass,'earnedXp',v_award);
end $$;

create function public.atelier_verified_leaderboard(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
begin
  if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429,'error','Slow down and try again.');end if;
  return jsonb_build_object('entries',coalesce((select jsonb_agg(jsonb_build_object(
    'rank',r.ranking,'displayName',r.alias,'verifiedXp',r.xp,'completedCount',r.completed_count) order by r.ranking)
    from (select row_number() over(order by sum(a.xp) desc,count(*) desc,u.alias) ranking,u.alias,sum(a.xp) xp,count(*) completed_count
      from public.atelier_verified_awards a join public.atelier_verified_users u on u.user_id=a.user_id
      group by u.alias order by ranking limit 50) r),'[]'::jsonb));
end $$;

revoke all on function public.atelier_verified_lock(uuid,text),public.atelier_verified_next(uuid,text),public.atelier_verified_snapshot(uuid),public.atelier_verified_status(uuid),public.atelier_verified_start(uuid,text,text,text,jsonb,jsonb),public.atelier_verified_submit(uuid,uuid,jsonb),public.atelier_verified_leaderboard(uuid) from public,anon,authenticated,service_role;
grant execute on function public.atelier_verified_status(uuid),public.atelier_verified_start(uuid,text,text,text,jsonb,jsonb),public.atelier_verified_submit(uuid,uuid,jsonb),public.atelier_verified_leaderboard(uuid) to service_role;
commit;
