-- Read-only support console. Apply to staging and validate before production.
-- This migration does not grant administrator access to any account automatically.
begin;
create schema if not exists atelier_admin_private;
revoke all on schema atelier_admin_private from public, anon, authenticated;
create table if not exists atelier_admin_private.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  approved_email text not null check (length(approved_email) between 3 and 320),
  granted_at timestamptz not null default now()
);
alter table atelier_admin_private.members enable row level security;
revoke all on atelier_admin_private.members from public, anon, authenticated;

create or replace function public.atelier_admin_access()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from atelier_admin_private.members m
    join auth.users u on u.id = m.user_id
    where m.user_id = auth.uid()
      and u.email_confirmed_at is not null
      and lower(u.email) = lower(m.approved_email)
  );
$$;

-- Return only small, validated identifier arrays from potentially malformed practice data.
create or replace function atelier_admin_private.ids(value jsonb)
returns jsonb language sql immutable set search_path = ''
as $$
  select coalesce(jsonb_agg(id order by id), '[]'::jsonb)
  from (
    select distinct v #>> '{}' as id
    from jsonb_array_elements(case when jsonb_typeof(value) = 'array' then value else '[]'::jsonb end) as e(v)
    where jsonb_typeof(v) = 'string' and (v #>> '{}') ~ '^[A-Za-z0-9_-]{1,80}$'
    order by id limit 512
  ) as ids;
$$;
create or replace function atelier_admin_private.metric(value jsonb)
returns bigint language sql immutable set search_path = ''
as $$
  select case when jsonb_typeof(value) = 'number' and (value #>> '{}') ~ '^[0-9]{1,9}$'
    then (value #>> '{}')::bigint else null end;
$$;
revoke all on function atelier_admin_private.ids(jsonb) from public, anon, authenticated;
revoke all on function atelier_admin_private.metric(jsonb) from public, anon, authenticated;

create or replace function public.atelier_admin_learners(
  p_search text default '', p_page integer default 0
)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  q text;
  page_rows jsonb;
  matching bigint;
  overview jsonb;
begin
  if not public.atelier_admin_access() then
    raise exception using errcode = '42501', message = 'Developer access required';
  end if;
  if p_page is null or p_page < 0 or p_page > 10000 or p_search is null or length(p_search) > 254 then
    raise exception using errcode = '22023', message = 'Invalid pagination or search';
  end if;
  q := lower(trim(p_search));
  select jsonb_build_object(
    'registered', count(*),
    'confirmed', count(*) filter (where u.email_confirmed_at is not null),
    'signedIn7d', count(*) filter (where u.last_sign_in_at >= now() - interval '7 days'),
    'onboarded', count(*) filter (where p.progress->'profileCompleted' = 'true'::jsonb)
  ) into overview
    from auth.users u left join public.user_progress p on p.user_id = u.id;
  select count(*) into matching from auth.users u
    where q = '' or position(q in lower(coalesce(u.email,''))) > 0 or u.id::text = q;
  select coalesce(jsonb_agg(r.payload order by r.created_at desc, r.id), '[]'::jsonb)
    into page_rows
    from (
      select u.created_at, u.id, jsonb_build_object(
        'id', u.id,
        'email', u.email,
        'createdAt', u.created_at,
        'lastSignInAt', u.last_sign_in_at,
        'emailConfirmed', u.email_confirmed_at is not null,
        'updatedAt', p.updated_at,
        'hasProgress', p.user_id is not null,
        'onboarded', coalesce(p.progress->'profileCompleted' = 'true'::jsonb, false),
        'chosenPath', case when p.progress->>'chosenPath' in ('frontend','c','cpp','aptitude','Frontend Development','C Programming','C++ Programming','Interview Aptitude') then p.progress->>'chosenPath' else null end,
        'xp', atelier_admin_private.metric(p.progress->'xp'),
        'level', atelier_admin_private.metric(p.progress->'level'),
        'streak', atelier_admin_private.metric(p.progress->'stats'->'currentStreak'),
        'studyMinutes', atelier_admin_private.metric(p.progress->'stats'->'totalStudyMinutes'),
        'completedQuestIds', atelier_admin_private.ids(p.progress->'completedQuests') || atelier_admin_private.ids(p.progress->'completedBossQuests'),
        'achievementIds', atelier_admin_private.ids(p.progress->'unlockedAchievements'),
        'activeQuest', case when p.progress->>'activeQuest' ~ '^[A-Za-z0-9_-]{1,80}$' then p.progress->>'activeQuest' else null end
      ) as payload
      from auth.users u left join public.user_progress p on p.user_id = u.id
      where q = '' or position(q in lower(coalesce(u.email,''))) > 0 or u.id::text = q
      order by u.created_at desc, u.id
      limit 25 offset (p_page * 25)
    ) r;
  return jsonb_build_object('overview', overview, 'matching', matching, 'page', p_page, 'learners', page_rows);
end;
$$;
revoke all on function public.atelier_admin_access() from public, anon, authenticated;
revoke all on function public.atelier_admin_learners(text,integer) from public, anon, authenticated;
grant execute on function public.atelier_admin_access() to authenticated;
grant execute on function public.atelier_admin_learners(text,integer) to authenticated;
commit;
