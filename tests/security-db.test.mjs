// Run setup: npm install --prefix test-results/security-db --no-save --ignore-scripts @electric-sql/pglite
// Embedded PostgreSQL only. No production credentials, network or real user records.
import { PGlite } from '../test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js'
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
const db=new PGlite()
const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002'
try{
 await db.exec(`
 CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
 CREATE SCHEMA auth;
 CREATE TABLE auth.users(id uuid PRIMARY KEY);
 INSERT INTO auth.users VALUES ('${A}'),('${B}');
 CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE SQL STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 GRANT USAGE ON SCHEMA auth TO authenticated, service_role;
 CREATE TABLE public.user_progress(user_id uuid PRIMARY KEY,progress jsonb);
 INSERT INTO public.user_progress VALUES ('${A}','{"xp":20}'),('${B}','{"xp":50}');
 ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
 CREATE POLICY old_overly_broad ON public.user_progress FOR ALL TO authenticated USING(true) WITH CHECK(true);
 GRANT ALL ON public.user_progress TO anon,authenticated;
 CREATE VIEW public.leaderboard_view AS SELECT user_id,progress FROM public.user_progress;
 GRANT SELECT ON public.leaderboard_view TO anon,authenticated;
 `)
 for(const name of ['20261227153000_mentor_quota.sql','20261227153100_progress_owner_boundary.sql']){
  await db.exec(await readFile('supabase/migrations/'+name,'utf8'))
 }
 await db.exec("SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub','"+A+"',false);")
 const own=await db.query('select user_id from user_progress')
 assert.deepEqual(own.rows.map(r=>r.user_id),[A])
 const other=await db.query('update user_progress set progress=$1 where user_id=$2 returning user_id',[JSON.stringify({xp:9999}),B]);assert.equal(other.rows.length,0)
 await assert.rejects(db.query('insert into user_progress values ($1,$2)',[B,JSON.stringify({xp:9999})]))
 await assert.rejects(db.query('select * from leaderboard_view'))
 await assert.rejects(db.query('select * from atelier_mentor_quota'))
 await assert.rejects(db.query('select * from atelier_consume_mentor_quota($1)',[A]))
 const updateOwn=await db.query('update user_progress set progress=$1 where user_id=$2 returning user_id',[JSON.stringify({xp:30}),A]);assert.equal(updateOwn.rows.length,1)
 await db.exec('reset role; set role anon')
 await assert.rejects(db.query('select * from user_progress'))
 await assert.rejects(db.query('select * from leaderboard_view'))
 await db.exec('reset role; set role service_role')
 const consume=async id=>(await db.query('select * from atelier_consume_mentor_quota($1)',[id])).rows[0]
 for(let i=0;i<3;i++){const q=await consume(A);assert.equal(q.allowed,true);assert.equal(q.remaining,14-i)}
 const denied=await consume(A);assert.equal(denied.allowed,false);assert.equal(denied.remaining,12)
 assert.equal((await consume(B)).remaining,14)
 await db.query('update atelier_mentor_quota set week_count=14, minute_count=0 where user_id=$1',[A])
 assert.equal((await consume(A)).remaining,0)
 assert.equal((await consume(A)).allowed,false)
 await db.exec('reset role')
 assert.deepEqual((await db.query('select user_id,progress from user_progress order by user_id')).rows.map(r=>r.progress.xp),[30,50])
 console.log('PASS original permissive policy overridden by restrictive ownership; anonymous and cross-account reads/writes blocked; legacy leaderboard revoked; quota service-only, 3/min and 15/week; separate users isolated')
}finally{await db.close()}
