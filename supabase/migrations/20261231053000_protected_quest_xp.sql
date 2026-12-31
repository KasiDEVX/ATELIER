-- Protected XP: existing recorded balances are grandfathered once.
-- All later awards are server-owned fixed catalog rewards, never client values.
begin;
lock table public.user_progress in share row exclusive mode;
create table public.atelier_score_catalog (
 quest_id text primary key, path text not null check(path in ('frontend','c','cpp','aptitude')),
 position integer not null check(position>0), xp integer not null check(xp between 1 and 10000), unique(path,position)
);

insert into public.atelier_score_catalog(quest_id,path,position,xp) values
('html-01','frontend',1,100),
('html-02','frontend',2,150),
('html-03','frontend',3,175),
('html-04','frontend',4,250),
('html-05','frontend',5,300),
('html-06','frontend',6,275),
('html-07','frontend',7,400),
('html-08','frontend',8,375),
('html-09','frontend',9,425),
('html-boss','frontend',10,1000),
('faq-workshop','frontend',11,100),
('css-01','frontend',12,150),
('css-02','frontend',13,125),
('css-03','frontend',14,225),
('css-04','frontend',15,350),
('css-05','frontend',16,250),
('css-06','frontend',17,375),
('css-07','frontend',18,400),
('css-08','frontend',19,500),
('css-09','frontend',20,550),
('css-boss','frontend',21,1200),
('js-01','frontend',22,100),
('js-02','frontend',23,175),
('js-03','frontend',24,225),
('js-04','frontend',25,300),
('js-05','frontend',26,350),
('js-06','frontend',27,325),
('js-07','frontend',28,375),
('js-08','frontend',29,500),
('js-09','frontend',30,525),
('js-boss','frontend',31,1500),
('react-01','frontend',32,150),
('react-02','frontend',33,175),
('react-03','frontend',34,250),
('react-04','frontend',35,375),
('react-05','frontend',36,350),
('react-06','frontend',37,400),
('react-07','frontend',38,425),
('react-08','frontend',39,550),
('react-09','frontend',40,575),
('react-boss','frontend',41,2000),
('c-01','c',1,50),
('c-02','c',2,50),
('c-03','c',3,75),
('c-04','c',4,75),
('c-05','c',5,100),
('c-boss','c',6,175),
('cpp-01','cpp',1,50),
('cpp-02','cpp',2,50),
('cpp-03','cpp',3,75),
('cpp-04','cpp',4,75),
('cpp-05','cpp',5,100),
('cpp-boss','cpp',6,175),
('apt-01','aptitude',1,40),
('apt-09','aptitude',2,40),
('apt-10','aptitude',3,40),
('apt-11','aptitude',4,40),
('apt-12','aptitude',5,40),
('apt-02','aptitude',6,50),
('apt-13','aptitude',7,50),
('apt-14','aptitude',8,50),
('apt-15','aptitude',9,50),
('apt-03','aptitude',10,50),
('apt-04','aptitude',11,50),
('apt-22','aptitude',12,50),
('apt-06','aptitude',13,65),
('apt-16','aptitude',14,65),
('apt-17','aptitude',15,65),
('apt-18','aptitude',16,65),
('apt-19','aptitude',17,65),
('apt-20','aptitude',18,65),
('apt-21','aptitude',19,65),
('apt-07','aptitude',20,75),
('apt-23','aptitude',21,65),
('apt-24','aptitude',22,65),
('apt-05','aptitude',23,70),
('apt-08','aptitude',24,90);

create table public.atelier_score_achievement_catalog (
 achievement_id text primary key, kind text not null check(kind in ('quests','level','xp','window')),
 quest_ids text[] not null, threshold integer not null check(threshold>0), max_level integer,
 window_days integer, xp integer not null check(xp between 1 and 100000)
);

insert into public.atelier_score_achievement_catalog(achievement_id,kind,quest_ids,threshold,max_level,window_days,xp) values
('ach-prog-001','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09','c-01','c-02','c-03','c-04','c-05','cpp-01','cpp-02','cpp-03','cpp-04','cpp-05','apt-01','apt-09','apt-10','apt-11','apt-12','apt-02','apt-13','apt-14','apt-15','apt-03','apt-04','apt-22','apt-06','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-07','apt-23','apt-24']::text[],1,null,null,50),
('ach-prog-002','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09','c-01','c-02','c-03','c-04','c-05','cpp-01','cpp-02','cpp-03','cpp-04','cpp-05','apt-01','apt-09','apt-10','apt-11','apt-12','apt-02','apt-13','apt-14','apt-15','apt-03','apt-04','apt-22','apt-06','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-07','apt-23','apt-24']::text[],5,null,null,100),
('ach-prog-003','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09','c-01','c-02','c-03','c-04','c-05','cpp-01','cpp-02','cpp-03','cpp-04','cpp-05','apt-01','apt-09','apt-10','apt-11','apt-12','apt-02','apt-13','apt-14','apt-15','apt-03','apt-04','apt-22','apt-06','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-07','apt-23','apt-24']::text[],10,null,null,240),
('ach-prog-004','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09','c-01','c-02','c-03','c-04','c-05','cpp-01','cpp-02','cpp-03','cpp-04','cpp-05','apt-01','apt-09','apt-10','apt-11','apt-12','apt-02','apt-13','apt-14','apt-15','apt-03','apt-04','apt-22','apt-06','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-07','apt-23','apt-24']::text[],25,null,null,750),
('ach-prog-005','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','html-boss','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','css-boss','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','js-boss','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09','react-boss']::text[],41,null,null,15000),
('ach-prog-006','level','{}'::text[],5,null,null,150),
('ach-prog-007','level','{}'::text[],10,null,null,360),
('ach-prog-008','level','{}'::text[],25,null,null,2000),
('ach-prog-009','level','{}'::text[],50,null,null,9000),
('ach-prog-010','xp','{}'::text[],10000,null,null,2000),
('ach-html-001','quests',array['html-01']::text[],1,null,null,50),
('ach-html-003','quests',array['html-07']::text[],1,null,null,450),
('ach-html-004','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09']::text[],9,null,null,900),
('ach-css-001','quests',array['css-01']::text[],1,null,null,75),
('ach-css-002','quests',array['css-04']::text[],1,null,null,240),
('ach-css-003','quests',array['css-06']::text[],1,null,null,525),
('ach-css-004','quests',array['css-09']::text[],1,null,null,1000),
('ach-css-005','quests',array['css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09']::text[],9,null,null,1050),
('ach-js-001','quests',array['js-02']::text[],1,null,null,100),
('ach-js-002','quests',array['js-04']::text[],1,null,null,300),
('ach-js-003','quests',array['js-05']::text[],1,null,null,450),
('ach-js-004','quests',array['js-08']::text[],1,null,null,1000),
('ach-js-005','quests',array['js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09']::text[],9,null,null,1600),
('ach-react-001','quests',array['react-01']::text[],1,null,null,100),
('ach-react-002','quests',array['react-04']::text[],1,null,null,525),
('ach-react-003','quests',array['react-08']::text[],1,null,null,1200),
('ach-react-004','quests',array['react-09']::text[],1,null,null,1200),
('ach-react-005','quests',array['react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09']::text[],9,null,null,2000),
('ach-mastery-001','quests',array['html-01','html-02','html-03','html-04','html-05','html-06','html-07','html-08','html-09','faq-workshop','css-01','css-02','css-03','css-04','css-05','css-06','css-07','css-08','css-09','js-01','js-02','js-03','js-04','js-05','js-06','js-07','js-08','js-09','react-01','react-02','react-03','react-04','react-05','react-06','react-07','react-08','react-09']::text[],37,null,null,12000),
('ach-c-001','quests',array['c-01','c-02','c-03','c-04','c-05']::text[],5,null,null,150),
('ach-cpp-001','quests',array['cpp-01','cpp-02','cpp-03','cpp-04','cpp-05']::text[],5,null,null,150),
('ach-apt-001','quests',array['apt-01','apt-02','apt-03','apt-04','apt-05']::text[],5,null,null,113),
('ach-apt-002','quests',array['apt-01','apt-02','apt-03','apt-04','apt-05','apt-06','apt-07','apt-08']::text[],8,null,null,250),
('ach-apt-003','quests',array['apt-01','apt-09','apt-10','apt-11','apt-12']::text[],5,null,null,105),
('ach-apt-004','quests',array['apt-01','apt-09','apt-10','apt-11','apt-12','apt-02','apt-13','apt-14','apt-15','apt-03','apt-04','apt-22']::text[],12,null,null,240),
('ach-apt-005','quests',array['apt-06','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-07','apt-23','apt-24']::text[],10,null,null,250),
('ach-apt-006','quests',array['apt-01','apt-02','apt-03','apt-04','apt-05','apt-06','apt-07','apt-08','apt-09','apt-10','apt-11','apt-12','apt-13','apt-14','apt-15','apt-16','apt-17','apt-18','apt-19','apt-20','apt-21','apt-22','apt-23','apt-24']::text[],24,null,null,750),
('ach-boss-001','quests',array['html-boss']::text[],1,null,null,1500),
('ach-boss-002','quests',array['css-boss']::text[],1,null,null,1800),
('ach-boss-003','quests',array['js-boss']::text[],1,null,null,2400),
('ach-boss-004','quests',array['react-boss']::text[],1,null,null,4500),
('ach-boss-005','quests',array['html-boss','css-boss','js-boss','react-boss']::text[],4,null,null,50000),
('ach-boss-006','quests',array['html-boss','css-boss','js-boss','react-boss','c-boss','cpp-boss','apt-05','apt-08']::text[],3,null,null,9000),
('ach-col-001','quests',array['html-01','html-02','html-03','faq-workshop','css-01','css-02','js-01','js-02','react-01','react-02']::text[],10,null,null,360),
('ach-col-002','quests',array['html-04','html-05','html-06','css-03','css-05','js-03','js-04','react-03']::text[],8,null,null,900),
('ach-col-003','quests',array['html-07','html-08','html-09','css-04','css-06','css-07','js-05','js-06','js-07','react-04','react-05','react-06','react-07']::text[],13,null,null,2400),
('ach-col-004','quests',array['css-08','css-09','js-08','js-09','react-08','react-09']::text[],6,null,null,7500),
('ach-secret-002','window',array['js-boss','react-boss']::text[],2,null,7,60000),
('ach-secret-003','quests',array['html-boss','css-boss','js-boss','react-boss']::text[],4,20,null,40000);
create table public.atelier_score_accounts (
 user_id uuid primary key references public.atelier_verified_users(user_id) on delete cascade,
 starting_xp bigint not null default 0 check(starting_xp between 0 and 99999999),
 created_at timestamptz not null default statement_timestamp()
);
create table public.atelier_score_quests (
 user_id uuid not null references public.atelier_score_accounts(user_id) on delete cascade,
 quest_id text not null references public.atelier_score_catalog(quest_id),
 xp integer not null check(xp between 0 and 10000),
 grandfathered boolean not null default false,
 awarded_at timestamptz not null default statement_timestamp(),
 primary key(user_id,quest_id),
 check((grandfathered and xp=0) or (not grandfathered and xp>0))
);
create table public.atelier_score_achievements (
 user_id uuid not null references public.atelier_score_accounts(user_id) on delete cascade,
 achievement_id text not null references public.atelier_score_achievement_catalog(achievement_id),
 xp integer not null check(xp between 0 and 100000),
 grandfathered boolean not null default false,
 awarded_at timestamptz not null default statement_timestamp(),
 primary key(user_id,achievement_id),
 check((grandfathered and xp=0) or (not grandfathered and xp>0))
);
alter table public.atelier_score_achievement_catalog enable row level security;
alter table public.atelier_score_achievements enable row level security;
revoke all on public.atelier_score_achievement_catalog,public.atelier_score_achievements from public,anon,authenticated,service_role;

alter table public.atelier_score_catalog enable row level security;
alter table public.atelier_score_accounts enable row level security;
alter table public.atelier_score_quests enable row level security;
revoke all on public.atelier_score_catalog,public.atelier_score_accounts,public.atelier_score_quests from public,anon,authenticated,service_role;
-- Freeze all existing confirmed account balances and recorded quest IDs exactly once.
-- Stored balances are trusted only at this cutover by explicit owner decision.
create temp table atelier_score_cutover on commit drop as
select p.user_id,p.progress,
 case when jsonb_typeof(p.progress->'xp')='number' and p.progress->>'xp' ~ '^[0-9]{1,8}$'
 then (p.progress->>'xp')::bigint else 0 end as xp
from public.user_progress p join auth.users u on u.id=p.user_id
where u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false);
insert into public.atelier_verified_users(user_id) select user_id from atelier_score_cutover on conflict(user_id) do nothing;
insert into public.atelier_score_accounts(user_id,starting_xp) select user_id,xp from atelier_score_cutover;
insert into public.atelier_score_quests(user_id,quest_id,xp,grandfathered)
select p.user_id,c.quest_id,0,true from atelier_score_cutover p cross join public.atelier_score_catalog c
where (jsonb_typeof(p.progress->'completedQuests')='array' and (p.progress->'completedQuests') ? c.quest_id)
 or (jsonb_typeof(p.progress->'completedBossQuests')='array' and (p.progress->'completedBossQuests') ? c.quest_id);

create function public.atelier_score_total(p_user_id uuid) returns bigint
language sql stable set search_path=pg_catalog as $$
select coalesce((select starting_xp from public.atelier_score_accounts where user_id=p_user_id),0)
 + coalesce((select sum(xp) from public.atelier_score_quests where user_id=p_user_id),0)
 + coalesce((select sum(xp) from public.atelier_score_achievements where user_id=p_user_id),0);
$$;
create function public.atelier_score_eligible_achievements(p_user_id uuid) returns table(achievement_id text,xp integer)
language sql stable set search_path=pg_catalog as $$
select a.achievement_id,a.xp from public.atelier_score_achievement_catalog a
cross join lateral (select public.atelier_score_total(p_user_id) as total) s
where (a.max_level is null or (s.total/250)+1<=a.max_level) and case a.kind
 when 'level' then (s.total/250)+1>=a.threshold
 when 'xp' then s.total>=a.threshold
 when 'quests' then (select count(*) from public.atelier_score_quests q where q.user_id=p_user_id and q.quest_id=any(a.quest_ids))>=a.threshold
 when 'window' then (select count(*)>=a.threshold and max(q.awarded_at)-min(q.awarded_at)<=make_interval(days=>a.window_days)
 from public.atelier_score_quests q where q.user_id=p_user_id and q.quest_id=any(a.quest_ids) and not q.grandfathered)
 else false end;
$$;
-- Existing earned and already satisfied badges are covered by the frozen
-- opening balance, even if a legacy snapshot omitted their badge IDs.
insert into public.atelier_score_achievements(user_id,achievement_id,xp,grandfathered)
select p.user_id,a.achievement_id,0,true
from atelier_score_cutover p cross join public.atelier_score_achievement_catalog a
where jsonb_typeof(p.progress->'unlockedAchievements')='array' and (p.progress->'unlockedAchievements') ? a.achievement_id
on conflict(user_id,achievement_id) do nothing;
insert into public.atelier_score_achievements(user_id,achievement_id,xp,grandfathered)
select p.user_id,a.achievement_id,0,true
from atelier_score_cutover p cross join lateral public.atelier_score_eligible_achievements(p.user_id) a
on conflict(user_id,achievement_id) do nothing;

create function public.atelier_score_snapshot(p_user_id uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
select jsonb_build_object('xp',total,'level',(total/250)+1,'creditedQuestIds',coalesce((select jsonb_agg(quest_id order by quest_id) from public.atelier_score_quests where user_id=p_user_id),'[]'::jsonb),'bonusAchievementIds',coalesce((select jsonb_agg(achievement_id order by achievement_id) from public.atelier_score_achievements where user_id=p_user_id),'[]'::jsonb))
from (select public.atelier_score_total(p_user_id) total) s;
$$;
create function public.atelier_score_status(p_user_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
begin
 if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429);end if;
 return public.atelier_score_snapshot(p_user_id);
end $$;
create function public.atelier_score_leaderboard(p_user_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
begin
 if not public.atelier_verified_lock(p_user_id,'read') then return jsonb_build_object('status',429);end if;
 return jsonb_build_object('entries',coalesce((select jsonb_agg(jsonb_build_object(
 'rank',ranking,'displayName',alias,'xp',xp,'level',(xp/250)+1,'isYou',user_id=p_user_id) order by ranking)
 from (select row_number() over(order by score desc,u.alias) ranking,u.user_id,u.alias,s.score xp
 from (select a.user_id,public.atelier_score_total(a.user_id) score from public.atelier_score_accounts a) s
 join public.atelier_verified_users u on u.user_id=s.user_id order by ranking limit 50) ranked),'[]'::jsonb));
end $$;
-- A browser can neither call this RPC nor supply a passing verdict to the Edge Function.
create function public.atelier_score_begin(p_user_id uuid,p_quest_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare q public.atelier_score_catalog%rowtype;
begin
 if not public.atelier_verified_lock(p_user_id,'start') then return jsonb_build_object('status',429);end if;
 select * into q from public.atelier_score_catalog where quest_id=p_quest_id;
 if not found then return jsonb_build_object('status',404);end if;
 if exists(select 1 from public.atelier_score_quests where user_id=p_user_id and quest_id=p_quest_id)
 then return public.atelier_score_snapshot(p_user_id)||jsonb_build_object('already',true);end if;
 if exists(select 1 from public.atelier_score_catalog p where p.path=q.path and p.position<q.position and not exists(
 select 1 from public.atelier_score_quests s where s.user_id=p_user_id and s.quest_id=p.quest_id))
 then return jsonb_build_object('status',409);end if;
 return jsonb_build_object('already',false,'path',q.path);
end $$;
-- Server-side prerequisite validation and exact-once insert are serialized per account.
create function public.atelier_score_finish(p_user_id uuid,p_quest_id text,p_frontend_pass boolean) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare q public.atelier_score_catalog%rowtype; v_award integer; v_bonus bigint; v_earned jsonb;
begin
 if not public.atelier_verified_lock(p_user_id,'submit') then return jsonb_build_object('status',429);end if;
 select * into q from public.atelier_score_catalog where quest_id=p_quest_id;
 if not found then return jsonb_build_object('status',404);end if;
 if exists(select 1 from public.atelier_score_quests where user_id=p_user_id and quest_id=p_quest_id)
 then return public.atelier_score_snapshot(p_user_id)||jsonb_build_object('earnedXp',0,'earnedAchievementIds','[]'::jsonb);end if;
 if exists(select 1 from public.atelier_score_catalog p where p.path=q.path and p.position<q.position and not exists(
 select 1 from public.atelier_score_quests s where s.user_id=p_user_id and s.quest_id=p.quest_id))
 then return jsonb_build_object('status',409);end if;
 if q.path='frontend' then
  if p_frontend_pass is distinct from true then return jsonb_build_object('status',400);end if;
 elsif not exists(select 1 from public.atelier_verified_awards where user_id=p_user_id and quest_id=p_quest_id)
 then return jsonb_build_object('status',400);end if;
 insert into public.atelier_score_accounts(user_id) values(p_user_id) on conflict(user_id) do nothing;
 insert into public.atelier_score_quests(user_id,quest_id,xp) values(p_user_id,p_quest_id,q.xp)
 on conflict(user_id,quest_id) do nothing returning xp into v_award;
-- Derive every bonus from the private completion ledger and score before
 -- bonuses for this turn; do not trust the client's badge list or streak.
 with new_bonus as (
 insert into public.atelier_score_achievements(user_id,achievement_id,xp)
 select p_user_id,a.achievement_id,a.xp from public.atelier_score_eligible_achievements(p_user_id) a
 on conflict(user_id,achievement_id) do nothing returning achievement_id,xp
 )
 select coalesce(sum(xp),0),coalesce(jsonb_agg(achievement_id order by achievement_id),'[]'::jsonb)
 into v_bonus,v_earned from new_bonus;

 -- Update existing cloud profile XP/level via canonicalizing trigger without replacing personal progress.
 update public.user_progress set progress=progress where user_id=p_user_id;
 return public.atelier_score_snapshot(p_user_id)||jsonb_build_object('earnedXp',coalesce(v_award,0)+v_bonus,'earnedAchievementIds',v_earned);
end $$;
-- Even direct owner-account JSON writes cannot choose persisted XP or level.
create function public.atelier_score_canonicalize_progress() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
declare total bigint;
begin
 if jsonb_typeof(new.progress) is distinct from 'object' then raise exception 'Invalid progress';end if;
 total:=public.atelier_score_total(new.user_id);
 new.progress:=jsonb_set(jsonb_set(new.progress,'{xp}',to_jsonb(total),true),'{level}',to_jsonb(total/250+1),true);
 return new;
end $$;
create trigger atelier_score_canonicalize before insert or update of progress on public.user_progress
for each row execute function public.atelier_score_canonicalize_progress();
-- Answer verification must respect grandfathered completed quests, even if the
-- learner completed them during the brief interval after the earlier migration.
create or replace function public.atelier_verified_next(p_user_id uuid,p_path text)
returns text language sql stable set search_path=pg_catalog as $$
select c.quest_id from public.atelier_verified_catalog c
where c.path=p_path and not exists(select 1 from public.atelier_ranked_quest_credits a where a.user_id=p_user_id and a.quest_id=c.quest_id)
and not exists(select 1 from public.atelier_score_quests a where a.user_id=p_user_id and a.quest_id=c.quest_id)
order by c.position limit 1;
$$;
revoke all on function public.atelier_score_total(uuid),public.atelier_score_eligible_achievements(uuid),public.atelier_score_snapshot(uuid),public.atelier_score_status(uuid),public.atelier_score_leaderboard(uuid),public.atelier_score_begin(uuid,text),public.atelier_score_finish(uuid,text,boolean),public.atelier_score_canonicalize_progress() from public,anon,authenticated,service_role;
grant execute on function public.atelier_score_status(uuid),public.atelier_score_leaderboard(uuid),public.atelier_score_begin(uuid,text),public.atelier_score_finish(uuid,text,boolean) to service_role;
commit;
