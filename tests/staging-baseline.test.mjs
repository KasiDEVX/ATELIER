// Fresh-project setup, with synthetic Auth roles only. No live database access.
import {PGlite} from '../test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js'
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
const db=new PGlite()
const id='00000000-0000-4000-8000-000000000010'
try{
 await db.exec(`
 create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,service_role;
 insert into auth.users values ('${id}');
 `)
 for(const file of ['20261227152900_user_progress_baseline.sql','20261227153000_mentor_quota.sql','20261227153100_progress_owner_boundary.sql'])await db.exec(await readFile('supabase/migrations/'+file,'utf8'))
 await db.exec("set role authenticated;select set_config('request.jwt.claim.sub','"+id+"',false)")
 await db.query('insert into user_progress(user_id,progress,version) values($1,$2,4) on conflict(user_id) do update set progress=excluded.progress,updated_at=now()',[id,JSON.stringify({displayName:'Synthetic staging learner',xp:0})])
 const own=await db.query('select progress,updated_at from user_progress where user_id=$1',[id])
 assert.equal(own.rows.length,1);assert.equal(own.rows[0].progress.xp,0)
 await db.exec('reset role;set role service_role')
 assert.equal((await db.query('select * from atelier_consume_mentor_quota($1)',[id])).rows[0].allowed,true)
 console.log('PASS empty staging baseline, own progress upsert/read and protected mentor quota')
}finally{await db.close()}
