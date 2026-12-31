-- A normal quest submission is graded from the server-owned catalog. No
-- historical practice is promoted and no XP/identity claim is accepted.
begin;
create function public.atelier_verified_practice_submit(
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
  if p_path not in ('aptitude','c','cpp') or p_quest_id is distinct from public.atelier_verified_next(p_user_id,p_path) then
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
revoke all on function public.atelier_verified_practice_submit(uuid,text,text,text,jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.atelier_verified_practice_submit(uuid,text,text,text,jsonb,jsonb,jsonb) to service_role;
commit;
