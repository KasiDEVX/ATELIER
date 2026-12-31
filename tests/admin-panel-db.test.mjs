import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const packagePath=process.env.ATELIER_PGLITE_MODULE??resolve('test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js')
const {PGlite}=await import(pathToFileURL(packagePath).href)
const db = new PGlite()
const owner = '11111111-1111-4111-8111-111111111111'
const learner = '22222222-2222-4222-8222-222222222222'
const unconfirmed = '33333333-3333-4333-8333-333333333333'
await db.exec(`
create role anon; create role authenticated;
create schema auth;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, created_at timestamptz default now(), last_sign_in_at timestamptz, raw_user_meta_data jsonb, encrypted_password text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
grant usage on schema auth to authenticated;
create table public.user_progress(user_id uuid primary key references auth.users(id), progress jsonb, updated_at timestamptz default now());
alter table public.user_progress enable row level security;
create policy owner_select on public.user_progress for select to authenticated using (user_id = auth.uid());
grant select on public.user_progress to authenticated;
insert into auth.users (id,email,email_confirmed_at,last_sign_in_at,raw_user_meta_data,encrypted_password) values
 ('${owner}','owner@example.test',now(),now(),'{}','OWNER_HASH_SECRET'),
 ('${learner}','learner@example.test',now(),now(),'{"role":"admin"}','LEARNER_HASH_SECRET'),
 ('${unconfirmed}','pending@example.test',null,null,'{}','PENDING_HASH_SECRET');
insert into public.user_progress(user_id,progress) values
 ('${learner}', '{"xp":55,"level":3,"chosenPath":"Interview Aptitude","completedQuests":["apt-01","apt-01",15,{"secret":"HIDDEN"}],"completedBossQuests":[],"unlockedAchievements":["first-blood"],"profileCompleted":true,"stats":{"currentStreak":2,"totalStudyMinutes":42},"submissions":{"secret":"RESPONSE_SECRET"},"recentActivity":[{"private":"PRIVATE_ACTIVITY"}]}'),
 ('${owner}', '{"xp":"evil","completedQuests":{},"unlockedAchievements":false,"stats":{"currentStreak":-4}}');
`)
const sql = await readFile(new URL('../supabase/migrations/20261229053000_developer_panel.sql',import.meta.url),'utf8')
await db.exec(sql)
const query = async (sql, params = []) => (await db.query(sql, params)).rows[0]
const session = async (id, role = 'authenticated') => {
  await db.exec('reset role')
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id])
  await db.exec('set role ' + role)
}
await session(owner)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,false,'must not auto grant')
await assert.rejects(db.query("select public.atelier_admin_learners('',0)"), /Developer access required/)
await db.exec('reset role')
await db.query('insert into atelier_admin_private.members(user_id, approved_email) values ($1,$2),($3,$4)',[owner,'owner@example.test',unconfirmed,'pending@example.test'])
await session(learner)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,false)
await assert.rejects(db.query("select public.atelier_admin_learners('',0)"), /Developer access required/)
await assert.rejects(db.query("insert into atelier_admin_private.members(user_id,approved_email) values ($1,'learner@example.test')",[learner]), /permission denied/)
await assert.rejects(db.query("select * from auth.users"),/permission denied/)
await session(unconfirmed)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,false)
await session('', 'anon')
await assert.rejects(db.query('select public.atelier_admin_access()'),/permission denied/)
await assert.rejects(db.query("select public.atelier_admin_learners('',0)"),/permission denied/)
await session(owner)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,true)
assert.equal((await query('select count(*)::int as n from public.user_progress')).n,1,'direct RLS remains intact')
const data = (await query("select public.atelier_admin_learners('',0) as v")).v
assert.equal(data.overview.registered,3)
assert.equal(data.overview.confirmed,2)
assert.equal(data.overview.signedIn7d,2)
assert.equal(data.overview.onboarded,1)
const other = data.learners.find(x => x.id === learner)
assert.equal(other.xp,55)
assert.deepEqual(other.completedQuestIds,['apt-01'])
assert.equal(data.learners.find(x => x.id === owner).xp,null)
assert.equal(data.learners.find(x => x.id === unconfirmed).hasProgress,false)
for (const secret of ['HASH_SECRET','RESPONSE_SECRET','PRIVATE_ACTIVITY','HIDDEN','submissions','encrypted_password']) assert.ok(!JSON.stringify(data).includes(secret), secret)
assert.equal((await query("select public.atelier_admin_learners($1,0) as v",[learner])).v.matching,1)
assert.equal((await query("select public.atelier_admin_learners('LEARNER@EXAMPLE',0) as v")).v.matching,1)
assert.equal((await query("select public.atelier_admin_learners('%',0) as v")).v.matching,0)
await assert.rejects(db.query("select public.atelier_admin_learners('',-1)"),/Invalid pagination/)
await assert.rejects(db.query("select public.atelier_admin_learners(repeat('x',255),0)"),/Invalid pagination/)
await db.exec('reset role')
for(let i=1;i<=28;i++){
 const id='44444444-4444-4444-8444-'+String(i).padStart(12,'0')
 await db.query("insert into auth.users(id,email,created_at) values ($1,$2,now())",[id,'page'+i+'@example.test'])
}
await session(owner)
const first=(await query("select public.atelier_admin_learners('',0) as v")).v
const second=(await query("select public.atelier_admin_learners('',1) as v")).v
assert.equal(first.matching,31)
assert.equal(first.learners.length,25)
assert.equal(second.learners.length,6)
assert.equal(new Set([...first.learners,...second.learners].map(l=>l.id)).size,31)
await db.exec('reset role')
await db.exec("update auth.users set email='changed@example.test' where id='"+owner+"'")
await session(owner)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,false)
await assert.rejects(db.query("select public.atelier_admin_learners('',0)"), /Developer access required/)
await db.exec('reset role')
await db.exec("update auth.users set email='owner@example.test' where id='"+owner+"'")
await db.exec("delete from atelier_admin_private.members where user_id='"+owner+"'")
await session(owner)
assert.equal((await query('select public.atelier_admin_access() as allowed')).allowed,false)
await assert.rejects(db.query("select public.atelier_admin_learners('',0)"), /Developer access required/)
await db.close()
console.log('PASS: admin privilege enforcement, forged metadata, anonymous denial, RLS unchanged, bounded search, redaction, revoked/changed email, malformed progress')
