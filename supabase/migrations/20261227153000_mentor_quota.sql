-- Server-owned quota; no existing data changes. Apply to staging first.
begin;
create table if not exists public.atelier_mentor_quota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  week_start date not null,
  week_count integer not null default 0 check(week_count between 0 and 15),
  minute_start timestamptz not null,
  minute_count integer not null default 0 check(minute_count between 0 and 3)
);
alter table public.atelier_mentor_quota enable row level security;
revoke all on table public.atelier_mentor_quota from public,anon,authenticated;
grant select,insert,update on table public.atelier_mentor_quota to service_role;
create or replace function public.atelier_consume_mentor_quota(p_user_id uuid)
returns table(allowed boolean,remaining integer,retry_after integer)
language plpgsql security invoker set search_path=pg_catalog,public
as $$
declare
  t timestamptz; w date; m timestamptz; q public.atelier_mentor_quota%rowtype;
begin
  t:=clock_timestamp();w:=date_trunc('week',t at time zone 'UTC')::date;m:=date_trunc('minute',t);
  insert into public.atelier_mentor_quota(user_id,week_start,minute_start)
    values(p_user_id,w,m) on conflict(user_id) do nothing;
  select * into strict q from public.atelier_mentor_quota where user_id=p_user_id for update;
  -- Re-read time after acquiring the row lock, not before waiting on a concurrent call.
  t:=clock_timestamp();w:=date_trunc('week',t at time zone 'UTC')::date;m:=date_trunc('minute',t);
  if q.week_start<>w then q.week_start:=w;q.week_count:=0;end if;
  if q.minute_start<>m then q.minute_start:=m;q.minute_count:=0;end if;
  if q.week_count>=15 then
    return query select false,0,greatest(1,ceil(extract(epoch from (((w+7)::timestamp at time zone 'UTC')-t)))::integer);return;
  end if;
  if q.minute_count>=3 then
    return query select false,15-q.week_count,greatest(1,ceil(extract(epoch from (m+interval '1 minute'-t)))::integer);return;
  end if;
  update public.atelier_mentor_quota set week_start=q.week_start,week_count=q.week_count+1,minute_start=q.minute_start,minute_count=q.minute_count+1 where user_id=p_user_id;
  return query select true,14-q.week_count,0;
end $$;
revoke all on function public.atelier_consume_mentor_quota(uuid) from public,anon,authenticated;
grant execute on function public.atelier_consume_mentor_quota(uuid) to service_role;
commit;
