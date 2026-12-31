-- Staging-first migration: restrict legacy sync to its owner.
-- Existing client-written XP is still practice-only and is not trustworthy ranking data.
begin;
do $$
begin
  if to_regclass('public.user_progress') is null then
    raise exception 'Missing expected public.user_progress; inspect the existing schema before applying';
  end if;
  if not exists(select 1 from pg_attribute where attrelid='public.user_progress'::regclass and attname='user_id' and atttypid='uuid'::regtype and not attisdropped) then
    raise exception 'Unexpected user_progress.user_id type; inspect schema';
  end if;
end $$;
alter table public.user_progress enable row level security;
revoke all on table public.user_progress from public, anon;
grant select,insert,update on table public.user_progress to authenticated;
-- Restrictive policy is ANDed with any existing permissive policies.
drop policy if exists atelier_owner_boundary on public.user_progress;
create policy atelier_owner_boundary on public.user_progress as restrictive for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists atelier_owner_select on public.user_progress;
create policy atelier_owner_select on public.user_progress for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists atelier_owner_insert on public.user_progress;
create policy atelier_owner_insert on public.user_progress for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists atelier_owner_update on public.user_progress;
create policy atelier_owner_update on public.user_progress for update to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- Prevent historical client-written XP from masquerading as verified public ranking.
-- Re-enable a NEW, server-owned ranking view only after the authoritative ledger is ready.
do $$
begin
  if to_regclass('public.leaderboard_view') is not null then
    execute 'revoke all on public.leaderboard_view from public, anon, authenticated';
  end if;
end $$;
commit;
