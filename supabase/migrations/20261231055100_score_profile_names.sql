-- Only the learner's chosen profile nickname/player tag is public on the score board.
-- Email, auth metadata, user IDs and private progress are never returned.
begin;
create or replace function public.atelier_score_leaderboard(p_user_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
begin
 if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429);end if;
 return jsonb_build_object('entries',coalesce((select jsonb_agg(jsonb_build_object(
 'rank',ranking,'displayName',display_name,'xp',xp,'level',(xp/250)+1,'isYou',user_id=p_user_id) order by ranking)
 from (select row_number() over(order by score desc,u.alias) ranking,u.user_id,
 coalesce(
  case when jsonb_typeof(p.progress->'displayName')='string'
  and char_length(btrim(p.progress->>'displayName')) between 1 and 48
  and btrim(p.progress->>'displayName') !~ '[[:cntrl:]<>@]'
  and btrim(p.progress->>'displayName') not like '%://%'
  and btrim(p.progress->>'displayName')=translate(btrim(p.progress->>'displayName'),chr(8234)||chr(8235)||chr(8236)||chr(8237)||chr(8238)||chr(8294)||chr(8295)||chr(8296)||chr(8297),'')
  then btrim(p.progress->>'displayName') end,
  case when jsonb_typeof(p.progress->'playerTag')='string' and p.progress->>'playerTag' ~ '^[A-Za-z0-9-]{3,24}$'
  then p.progress->>'playerTag' end,
  u.alias
 ) display_name,s.score xp
 from (select a.user_id,public.atelier_score_total(a.user_id) score from public.atelier_score_accounts a) s
 join public.atelier_verified_users u on u.user_id=s.user_id
 left join public.user_progress p on p.user_id=s.user_id
 order by ranking limit 50) ranked),'[]'::jsonb));
end $$;
-- Maintain the exact service-role-only privilege boundary.
revoke all on function public.atelier_score_leaderboard(uuid) from public,anon,authenticated,service_role;
grant execute on function public.atelier_score_leaderboard(uuid) to service_role;
commit;
