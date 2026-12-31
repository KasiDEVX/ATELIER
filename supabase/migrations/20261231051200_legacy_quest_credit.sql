-- One-time historical credit from the existing persisted practice snapshot.
-- It is NOT server-verified evidence. No raw XP or new client claim is accepted.
begin;
create table public.atelier_legacy_quest_credits (
  user_id uuid not null references public.atelier_verified_users(user_id) on delete cascade,
  quest_id text not null references public.atelier_verified_catalog(quest_id),
  xp integer not null check(xp between 1 and 1000),
  migrated_at timestamptz not null default statement_timestamp(),
  primary key(user_id,quest_id)
);
alter table public.atelier_legacy_quest_credits enable row level security;
revoke all on public.atelier_legacy_quest_credits from public,anon,authenticated,service_role;
-- Freeze the cutover snapshot once. Derive the reward from catalog metadata, not the personal XP field.
create temporary table atelier_credit_cutover on commit drop as
select distinct p.user_id,c.quest_id,c.xp
from public.user_progress p
join auth.users u on u.id=p.user_id and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
cross join public.atelier_verified_catalog c
cross join lateral (select p.progress->'submissions'->c.quest_id as s) submission
where ((jsonb_typeof(p.progress->'completedQuests')='array' and (p.progress->'completedQuests') ? c.quest_id)
    or (jsonb_typeof(p.progress->'completedBossQuests')='array' and (p.progress->'completedBossQuests') ? c.quest_id))
and s->>'status'='completed' and s->>'submissionMethod'='answers'
and s->'validationResult'->>'questId'=c.quest_id and s->'validationResult'->>'overallVerdict'='pass';
insert into public.atelier_verified_users(user_id)
select distinct user_id from atelier_credit_cutover on conflict(user_id) do nothing;
insert into public.atelier_legacy_quest_credits(user_id,quest_id,xp)
select user_id,quest_id,xp from atelier_credit_cutover on conflict(user_id,quest_id) do nothing;
-- An actual server-graded award supersedes migrated credit for the same quest.
create view public.atelier_ranked_quest_credits with (security_invoker=true) as
select user_id,quest_id,xp,true as verified from public.atelier_verified_awards
union all
select l.user_id,l.quest_id,l.xp,false from public.atelier_legacy_quest_credits l
where not exists(select 1 from public.atelier_verified_awards a where a.user_id=l.user_id and a.quest_id=l.quest_id);
revoke all on public.atelier_ranked_quest_credits from public,anon,authenticated,service_role;

create or replace function public.atelier_verified_next(p_user_id uuid,p_path text)
returns text language sql stable set search_path=pg_catalog as $$
select c.quest_id from public.atelier_verified_catalog c
where c.path=p_path and not exists(select 1 from public.atelier_ranked_quest_credits a where a.user_id=p_user_id and a.quest_id=c.quest_id)
order by c.position limit 1;
$$;
create or replace function public.atelier_verified_snapshot(p_user_id uuid)
returns jsonb language sql stable set search_path=pg_catalog as $$
select jsonb_build_object(
  'verifiedXp',coalesce(sum(xp) filter(where verified),0),
  'legacyXp',coalesce(sum(xp) filter(where not verified),0),
  'completedQuestIds',coalesce(jsonb_agg(quest_id order by quest_id) filter(where verified),'[]'::jsonb),
  'legacyQuestIds',coalesce(jsonb_agg(quest_id order by quest_id) filter(where not verified),'[]'::jsonb),
  'nextQuestByPath',jsonb_build_object('aptitude',public.atelier_verified_next(p_user_id,'aptitude'),'c',public.atelier_verified_next(p_user_id,'c'),'cpp',public.atelier_verified_next(p_user_id,'cpp'))
) from public.atelier_ranked_quest_credits where user_id=p_user_id;
$$;
-- Only a frozen migrated quest or the normal next quest can be newly graded.
create function public.atelier_verified_can_grade(p_user_id uuid,p_path text,p_quest_id text)
returns boolean language sql stable set search_path=pg_catalog as $$
select coalesce(p_quest_id=public.atelier_verified_next(p_user_id,p_path),false) or exists(
  select 1 from public.atelier_ranked_quest_credits a join public.atelier_verified_catalog c on c.quest_id=a.quest_id
  where a.user_id=p_user_id and a.quest_id=p_quest_id and c.path=p_path and not a.verified
);
$$;
revoke all on function public.atelier_verified_can_grade(uuid,text,text) from public,anon,authenticated,service_role;


create or replace function public.atelier_verified_start(p_user_id uuid,p_path text,p_quest_id text,p_revision text,p_questions jsonb,p_expected jsonb)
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
  if p_path not in ('aptitude','c','cpp') or not public.atelier_verified_can_grade(p_user_id,p_path,p_quest_id) then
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

create or replace function public.atelier_verified_submit(p_user_id uuid,p_attempt_id uuid,p_answers jsonb)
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
    if public.atelier_verified_can_grade(p_user_id,(select path from public.atelier_verified_catalog where quest_id=v_attempt.quest_id),v_attempt.quest_id) then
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

create or replace function public.atelier_verified_practice_submit(
  p_user_id uuid,p_path text,p_quest_id text,p_revision text,
  p_questions jsonb,p_expected jsonb,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  v_catalog public.atelier_verified_catalog%rowtype;
  v_attempt uuid;
  v_now timestamptz;
  v_count integer;
  v_q jsonb;
  v_ids text[] := '{}';
  v_id text;
begin
  if not public.atelier_verified_lock(p_user_id,'start') then
    return jsonb_build_object('status',429,'error','Too many starts.');
  end if;
  if exists(select 1 from public.atelier_verified_awards where user_id=p_user_id and quest_id=p_quest_id) then
    return public.atelier_verified_snapshot(p_user_id)||jsonb_build_object('passed',true,'earnedXp',0);
  end if;
  if p_path not in ('aptitude','c','cpp') or not public.atelier_verified_can_grade(p_user_id,p_path,p_quest_id) then
    return jsonb_build_object('status',409,'error','Only the next verified quest can be submitted.');
  end if;
  select * into v_catalog from public.atelier_verified_catalog where quest_id=p_quest_id and path=p_path;
  if not found or p_revision is distinct from v_catalog.revision then
    return jsonb_build_object('status',503,'error','Verified catalog unavailable.');
  end if;
  if jsonb_typeof(p_questions) is distinct from 'array' or jsonb_typeof(p_expected) is distinct from 'object'
     or jsonb_typeof(p_answers) is distinct from 'object' then
    return jsonb_build_object('status',400,'error','Invalid answers.');
  end if;
  v_count:=jsonb_array_length(p_questions);
  if v_count not between 1 and 10 or length(p_questions::text)>48000 or length(p_expected::text)>24000
    or length(p_answers::text)>16384
    or (select count(*) from jsonb_object_keys(p_expected))<>v_count
    or (select count(*) from jsonb_object_keys(p_answers))<>v_count then
    return jsonb_build_object('status',400,'error','Invalid answers.');
  end if;
  for v_q in select value from jsonb_array_elements(p_questions) loop
    v_id:=v_q->>'id';
    if v_id is null or v_id !~ '^[0-9a-f-]{36}$' or v_id=any(v_ids)
      or jsonb_typeof(p_expected->v_id) is distinct from 'object'
      or jsonb_typeof(p_expected->v_id->'expected') is distinct from 'string'
      or (p_expected->v_id->>'kind') is distinct from (v_q->>'kind')
      or (v_q->>'kind') not in ('choice','text','number')
      or jsonb_typeof(p_answers->v_id) is distinct from 'string'
      or length(p_answers->>v_id)>1024 then
      return jsonb_build_object('status',400,'error','Invalid answers.');
    end if;
    v_ids:=array_append(v_ids,v_id);
  end loop;
  if (select submits from public.atelier_verified_users where user_id=p_user_id)>=15 then
    return jsonb_build_object('status',429,'error','Too many submissions.');
  end if;
  v_now:=clock_timestamp();
  if (select count(*) from public.atelier_verified_attempts where user_id=p_user_id and created_at>v_now-interval '1 day')>=60 then
    return jsonb_build_object('status',429,'error','Daily verified attempt limit reached.');
  end if;
  delete from public.atelier_verified_attempts t where user_id=p_user_id and expires_at<v_now-interval '30 days'
    and not exists(select 1 from public.atelier_verified_awards a where a.attempt_id=t.attempt_id);
  -- Snapshot the actual practice variants at submit time; reuse the exact
  -- grader and one-award ledger inside the same account-locked transaction.
  insert into public.atelier_verified_attempts(user_id,quest_id,xp,revision,questions,expected,created_at,expires_at)
  values(p_user_id,p_quest_id,v_catalog.xp,v_catalog.revision,p_questions,p_expected,v_now,v_now+interval '20 minutes')
  returning attempt_id into v_attempt;
  return public.atelier_verified_submit(p_user_id,v_attempt,p_answers);
end $$;

create or replace function public.atelier_verified_leaderboard(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
begin
  if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429,'error','Slow down and try again.');end if;
  return jsonb_build_object('entries',coalesce((select jsonb_agg(jsonb_build_object(
    'rank',r.ranking,'displayName',r.alias,'verifiedXp',r.verified_xp,'legacyXp',r.legacy_xp,'completedCount',r.completed_count) order by r.ranking)
    from (select row_number() over(order by sum(a.xp) desc,count(*) desc,u.alias) ranking,u.alias,
      coalesce(sum(a.xp) filter(where a.verified),0) verified_xp,coalesce(sum(a.xp) filter(where not a.verified),0) legacy_xp,count(*) completed_count
      from public.atelier_ranked_quest_credits a join public.atelier_verified_users u on u.user_id=a.user_id
      group by u.alias order by ranking limit 50) r),'[]'::jsonb));
end $$;
commit;
