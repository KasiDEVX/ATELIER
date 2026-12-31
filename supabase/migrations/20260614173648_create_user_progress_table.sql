-- User progress table for hybrid persistence
create table user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  progress jsonb not null default '{}'::jsonb,
  version integer not null default 4,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(user_id)
);

-- RLS: users can only read/write their own row
alter table user_progress enable row level security;

create policy "Users can read own progress"
  on user_progress for select using (auth.uid() = user_id);

create policy "Users can insert own progress"
  on user_progress for insert with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on user_progress for update using (auth.uid() = user_id);

-- Index for fast lookups by user_id
create index idx_user_progress_user_id on user_progress(user_id);;
