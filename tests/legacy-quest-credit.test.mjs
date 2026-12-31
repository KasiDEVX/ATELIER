import assert from 'node:assert/strict'
import {PGlite} from '@electric-sql/pglite'
import {readFile} from 'node:fs/promises'
const db=new PGlite()
const A='10000000-0000-4000-8000-000000000001',B='10000000-0000-4000-8000-000000000002',C='10000000-0000-4000-8000-000000000003',D='10000000-0000-4000-8000-000000000004'
const Q='10000000-0000-4000-8000-000000000099',rev='a'.repeat(64)
const questions=[{id:Q,description:'2+2',kind:'number'}],expected={[Q]:{kind:'number',expected:'4'}}
const call=async(name,...args)=>(await db.query('select public.atelier_verified_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as r',args)).rows[0].r
const grade=(user,quest,answer='4',path='aptitude')=>call('practice_submit',user,path,quest,rev,JSON.stringify(questions),JSON.stringify(expected),JSON.stringify({[Q]:answer}))
const pass=id=>({submissionMethod:'answers',status:'completed',completedAt:'2026-12-30T00:00:00Z',validationResult:{questId:id,overallVerdict:'pass'}})
const migrate=async name=>db.exec(await readFile('supabase/migrations/'+name,'utf8'))
try{
 await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean default false);")
 for(const user of [A,B,C,D])await db.query('insert into auth.users values($1,$2,$3)',[user,user===D?null:'2026-12-01T00:00:00Z',false])
 await migrate('20261227152900_user_progress_baseline.sql')
 await migrate('20261227153200_verified_progress.sql')
 await migrate('20261231041200_unified_practice_verification.sql')
 for(const [id,path,pos,xp] of [['apt-01','aptitude',1,50],['apt-02','aptitude',2,60],['apt-03','aptitude',3,70],['c-01','c',1,80],['cpp-01','cpp',1,90],['cpp-boss','cpp',2,100]])await db.query('insert into public.atelier_verified_catalog values($1,$2,$3,$1,$4,$5)',[id,path,pos,xp,rev])
 // A was already genuinely verified on apt-01, so the migration must not double award.
 await db.exec('set role service_role');assert.equal((await grade(A,'apt-01')).earnedXp,50);await db.exec('reset role')
 const a={xp:999999,completedQuests:['apt-01','apt-02','apt-02','c-01','not-a-quest','apt-03'],completedBossQuests:['cpp-boss'],submissions:{'apt-01':pass('apt-01'),'apt-02':pass('apt-02'),'c-01':{...pass('c-01'),validationResult:{questId:'c-01',overallVerdict:'fail'}},'cpp-boss':pass('cpp-boss')}}
 const b={xp:1,completedQuests:['apt-01','cpp-01'],completedBossQuests:[],submissions:{'apt-01':pass('apt-01'),'cpp-01':pass('cpp-01')}}
 const d={completedQuests:['apt-01'],submissions:{'apt-01':pass('apt-01')}}
 for(const [u,p] of [[A,a],[B,b],[D,d],[C,{completedQuests:{'apt-01':true},submissions:{'apt-01':pass('apt-01')}}]])await db.query('insert into public.user_progress(user_id,progress) values($1,$2)',[u,JSON.stringify(p)])
 await migrate('20261231051200_legacy_quest_credit.sql')
 assert.equal((await db.query('select count(*)::int n from public.atelier_legacy_quest_credits')).rows[0].n,5)
 assert.equal((await db.query('select count(*)::int n from public.atelier_verified_awards')).rows[0].n,1)
 await db.exec('set role authenticated')
 await assert.rejects(db.query('select * from public.atelier_legacy_quest_credits'))
 await assert.rejects(db.query('insert into public.atelier_legacy_quest_credits values ($1,$2,999)',[C,'apt-03']))
 await assert.rejects(db.query('select * from public.atelier_ranked_quest_credits'))
 await assert.rejects(call('leaderboard',A))
 await db.exec('reset role;set role service_role')
 let state=await call('status',A)
 assert.equal(state.verifiedXp,50);assert.equal(state.legacyXp,160);assert.deepEqual(state.legacyQuestIds,['apt-02','cpp-boss'])
 assert.equal(state.nextQuestByPath.aptitude,'apt-03');assert.equal(state.nextQuestByPath.c,'c-01')
 assert.equal(state.nextQuestByPath.cpp,'cpp-01') // a gap still cannot be skipped
 let board=await call('leaderboard',A)
 assert.equal(board.entries.length,2);assert.equal(board.entries[0].verifiedXp+board.entries[0].legacyXp,210)
 assert.equal(board.entries[0].completedCount,3)
 assert(board.entries.every(x=>/^Learner [0-9a-f]{8}$/.test(x.displayName)&&!('userId'in x)))
 assert.equal((await call('status',C)).legacyXp,0)
 assert.equal((await call('status',D)).legacyXp,0)
 assert.equal((await grade(C,'apt-02')).status,409)
 assert.equal((await grade(A,'apt-02','3')).passed,false)
 assert.equal((await call('status',A)).legacyXp,160)
 const promoted=await grade(A,'apt-02')
 assert.equal(promoted.passed,true);assert.equal(promoted.verifiedXp,110);assert.equal(promoted.legacyXp,100)
 assert.equal(promoted.verifiedXp+promoted.legacyXp,210)
 assert.equal((await grade(A,'apt-02')).earnedXp,0)
 const added=await grade(A,'apt-03')
 assert.equal(added.passed,true);assert.equal(added.verifiedXp+added.legacyXp,280)
 // Later client-written changes cannot mint more historical credit.
 await db.exec('reset role')
 await db.query('update public.user_progress set progress=$1 where user_id=$2',[JSON.stringify({completedQuests:['apt-01','apt-02','apt-03'],submissions:{'apt-01':pass('apt-01'),'apt-02':pass('apt-02'),'apt-03':pass('apt-03')}}),C])
 await db.exec('set role service_role')
 assert.equal((await call('status',C)).legacyXp,0)
 assert.equal((await grade(C,'apt-03')).status,409)
 assert.equal((await call('leaderboard',A)).entries.length,2)
 console.log('PASS frozen catalog-priced historical credit; confirmed accounts only; malformed/failed records excluded; no identity leak, unauthorized writes, live snapshot minting, prerequisite gap, or double XP; genuine grading upgrades old credit and new quests advance.')
}finally{await db.close()}
