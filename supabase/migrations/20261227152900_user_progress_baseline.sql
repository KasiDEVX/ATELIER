-- Baseline needed by an empty staging project. Existing production tables/rows are not replaced.
begin;
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  version integer not null default 4,
  updated_at timestamptz not null default now()
);
alter table public.user_progress enable row level security;
-- Ownership grants/policies are supplied by 20261227153100_progress_owner_boundary.sql.
commit;
