// Run from ATELIER after installing PGlite in test-results/security-db.
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const packagePath=process.env.ATELIER_PGLITE_MODULE??resolve('test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js')
const {PGlite}=await import(pathToFileURL(packagePath).href)
const db=new PGlite()
const A='00000000-0000-4000-8000-000000000011',B='00000000-0000-4000-8000-000000000022'
const Q='22222222-2222-4222-8222-222222222222',R='33333333-3333-4333-8333-333333333333',revision='a'.repeat(64)
const call=async(name,...args)=>(await db.query('select public.atelier_verified_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result',args)).rows[0].result
const q=[{id:Q,description:'What is 2+2?',kind:'choice',choices:['3','4','5','6'],expected:'SECRET_NOT_PUBLIC'}]
const e={[Q]:{kind:'choice',expected:'4'}}
const begin=async(user,path='aptitude',quest='apt-01',ver=revision,questions=q,expected=e)=>call('start',user,path,quest,ver,JSON.stringify(questions),JSON.stringify(expected))
const submit=(user,attempt,answers)=>call('submit',user,attempt,JSON.stringify(answers))
try{
 await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role BYPASSRLS;
 CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY);INSERT INTO auth.users VALUES ('${A}'),('${B}');`)
 await db.exec(await readFile('supabase/migrations/20261227153200_verified_progress.sql','utf8'))
 await db.exec(`insert into public.atelier_verified_catalog(quest_id,path,position,title,xp,revision) values
 ('apt-01','aptitude',1,'One',40,'${revision}'),
 ('apt-02','aptitude',2,'Two',50,'${revision}'),
 ('c-01','c',1,'Trace',75,'${revision}'),
 ('cpp-01','cpp',1,'Trace++',100,'${revision}');`)
 await db.exec('set role anon')
 await assert.rejects(db.query('select * from public.atelier_verified_awards'))
 await assert.rejects(call('status',A))
 await db.exec('reset role;set role authenticated')
 await assert.rejects(db.query('select * from public.atelier_verified_attempts'))
 await assert.rejects(db.query('insert into public.atelier_verified_awards(user_id,quest_id,attempt_id,xp) values($1,$2,$3,$4)',[A,'apt-01',Q,999]))
 await assert.rejects(call('status',A))
 await assert.rejects(begin(A))
 await assert.rejects(submit(A,Q,{[Q]:'4'}))
 await db.exec('reset role;set role service_role')
 await assert.rejects(db.query('select * from public.atelier_verified_attempts'))
 await assert.rejects(db.query('insert into public.atelier_verified_catalog values($1,$2,$3,$4,$5,$6)',['apt-99','aptitude',99,'Forged',999,revision]))
 assert.deepEqual(await call('status',A),{verifiedXp:0,completedQuestIds:[],nextQuestByPath:{aptitude:'apt-01',c:'c-01',cpp:'cpp-01'}})
 assert.equal((await begin(A,'aptitude','apt-02')).status,409)
 assert.equal((await begin(A,'aptitude','apt-01','b'.repeat(64))).status,503)
 const start=await begin(A)
 assert.equal(start.questId,'apt-01');assert.ok(start.attemptId)
 assert.deepEqual(start.questions,[{id:Q,description:'What is 2+2?',kind:'choice',choices:['3','4','5','6']}])
 assert.equal((await begin(A)).attemptId,start.attemptId,'do not reroll active attempt')
 assert.equal((await submit(B,start.attemptId,{[Q]:'4'})).status,404)
 assert.equal((await submit(A,start.attemptId,{[Q]:'4',[R]:'extra'})).status,400)
 assert.equal((await submit(A,start.attemptId,{[R]:'4'})).status,400)
 const wrong=await submit(A,start.attemptId,{[Q]:'3'})
 assert.equal(wrong.passed,false);assert.equal(wrong.earnedXp,0);assert.equal(wrong.verifiedXp,0)
 assert.equal((await submit(A,start.attemptId,{[Q]:'4'})).passed,false)
 const nextStart=await begin(A)
 assert.notEqual(nextStart.attemptId,start.attemptId)
 const [one,two]=await Promise.all([submit(A,nextStart.attemptId,{[Q]:'4'}),submit(A,nextStart.attemptId,{[Q]:'4'})])
 assert.equal(one.earnedXp+two.earnedXp,40)
 for(const result of [one,two]){assert.equal(result.passed,true);assert.equal(result.verifiedXp,40);assert.equal(result.nextQuestByPath.aptitude,'apt-02')}
 assert.equal((await begin(A)).status,409)
 const next=await begin(A,'aptitude','apt-02')
 assert.equal(next.questId,'apt-02')
 // An expiry is based on database time, not anything the client sent.
 await db.exec('reset role')
 await db.query("update public.atelier_verified_attempts set created_at=clock_timestamp()-interval '21 minutes',expires_at=clock_timestamp()-interval '1 minute' where attempt_id=$1",[next.attemptId])
 await db.exec('set role service_role')
 assert.equal((await submit(A,next.attemptId,{[Q]:'4'})).status,410)
 const textQuestion=[{id:Q,description:'Print a line.',kind:'text'}],textExpected={[Q]:{kind:'text',expected:'2  1'}}
 const c=await begin(B,'c','c-01',revision,textQuestion,textExpected)
 const cr=await submit(B,c.attemptId,{[Q]:'2  1\r\n'})
 assert.equal(cr.passed,true);assert.equal(cr.verifiedXp,75);assert.equal(cr.nextQuestByPath.c,null)
 const cppQuestion=[{id:Q,description:'What exact number?',kind:'number'}],cppExpected={[Q]:{kind:'number',expected:'2.50'}}
 const cpp=await begin(B,'cpp','cpp-01',revision,cppQuestion,cppExpected)
 assert.equal((await submit(B,cpp.attemptId,{[Q]:'+02.500'})).verifiedXp,175)
 assert.equal((await call('status',A)).verifiedXp,40)
 const board=await call('leaderboard',A)
 assert.equal(board.entries.length,2);assert.equal(board.entries[0].verifiedXp,175);assert.equal(board.entries[1].verifiedXp,40)
 assert.ok(board.entries.every(x=>Object.keys(x).sort().join(',')==='completedCount,displayName,rank,verifiedXp'&&/^Learner [0-9a-f]{8}$/.test(x.displayName)))
 await db.exec('reset role')
 assert.equal((await db.query('select count(*)::integer as n from public.atelier_verified_awards')).rows[0].n,3)
 await db.query('update public.atelier_verified_users set minute_start=date_trunc(\'minute\',clock_timestamp()),starts=10 where user_id=$1',[A])
 await db.exec('set role service_role');assert.equal((await begin(A,'aptitude','apt-02')).status,429)
 console.log('PASS verified SQL: RLS and RPC denial, no direct service-role table writes, exact grading, prerequisite, attempts, wrong owner, invalid answers, replay/race idempotency, expiry, separate users/paths, private leaderboard, rate limits.')
}finally{await db.close()}
