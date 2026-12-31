import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const {PGlite}=await import(pathToFileURL(process.env.ATELIER_PGLITE_MODULE??resolve('test-results/security-db/node_modules/@electric-sql/pglite/dist/index.js')).href)
const bundle=await build({stdin:{contents:[
 "export { GENERATED_CATALOG } from './supabase/functions/verified-progress/catalog.generated.ts'",
 "export { materializePractice } from './supabase/functions/verified-progress/practice.ts'",
 "export { practiceResponses } from './src/lib/practiceVerification.ts'",
 "export { getQuestById } from './src/data/learningPath.ts'",
 "export { validateAnswers } from './src/services/validators/answerValidator.ts'",
 "export { materializeAptitudeObjective } from './src/data/aptitudeVariants.ts'",
 "export { createVerifiedHandler } from './supabase/functions/verified-progress/handler.ts'"
].join('\n'),resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',write:false})
const {GENERATED_CATALOG,materializePractice,practiceResponses,getQuestById,validateAnswers,materializeAptitudeObjective,createVerifiedHandler}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))
async function render(q,indices){
 const quest=getQuestById(q.questId);assert(quest)
 const answers=Object.fromEntries(quest.objectives.map((o,i)=>[o.id,materializeAptitudeObjective(o,indices[i]).answer.expected]))
 const responses=await practiceResponses(quest,q.path,indices,answers)
 const attempt=await materializePractice(q,responses)
 assert(attempt,'client/server variant fingerprint mismatch: '+q.questId)
 assert(!JSON.stringify(attempt.questions).includes('"expected":'))
 for(const id of Object.keys(attempt.answers))assert.equal(attempt.answers[id],attempt.expected[id].expected)
 return {responses,attempt}
}
let variants=0
for(const q of GENERATED_CATALOG){
 for(let round=0;round<=12;round++){
  const indices=q.objectives.map(o=>round<o.variants.length?round:0)
  if(round>0&&!indices.some(Boolean))break
  await render(q,indices)
 }
 variants+=q.objectives.reduce((n,o)=>n+o.variants.length,0)
}
assert.equal(variants,2440)
const first=GENERATED_CATALOG.find(q=>q.path==='aptitude')
const valid=await render(first,first.objectives.map(o=>o.variants.length>1?3:0))
assert.equal(await materializePractice(first,[...valid.responses,{...valid.responses[0]}]),null)
const stale=valid.responses.map((r,i)=>i? r : {...r,fingerprint:'0'.repeat(64)})
assert.equal(await materializePractice(first,stale),null)
const badVariant=valid.responses.map((r,i)=>i?r:{...r,variant:99})
assert.equal(await materializePractice(first,badVariant),null)
const wrongVariant=valid.responses.map((r,i)=>i?r:{...r,variant:r.variant===0?1:0})
assert.equal(await materializePractice(first,wrongVariant),null)
const A='10000000-1000-4000-8000-100000000011',B='10000000-1000-4000-8000-100000000022'
let dispatched
const handler=createVerifiedHandler({authenticate:async()=>A,allowedOrigins:new Set(),dispatch:async(id,action)=>{dispatched={id,action};return {verifiedXp:0,completedQuestIds:[],nextQuestByPath:{aptitude:first.questId,c:'c-01',cpp:'cpp-01'},passed:false,earnedXp:0}}})
const request=body=>handler(new Request('http://localhost/test',{method:'POST',headers:{Authorization:'Bearer synthetic','Content-Type':'application/json'},body:JSON.stringify(body)}))
const body={action:'practice',path:'aptitude',questId:first.questId,answers:valid.responses}
assert.equal((await request(body)).status,200)
assert.equal(dispatched.id,A);assert.equal(dispatched.action.action,'practice')
for(const forged of [{...body,xp:99999},{...body,userId:B},{...body,answers:[{...valid.responses[0],expected:'4'}]},{...body,answers:[{...valid.responses[0],fingerprint:'fake'}]},{...body,answers:[{...valid.responses[0],variant:13}]},{...body,path:'cpp'}]){
 assert.equal((await request(forged)).status,400)
}
console.log('PASS exact client/server fingerprints across '+variants+' catalog variants; stale variants and forged payloads denied.')
const db=new PGlite()
const call=async(name,...args)=>(await db.query('select public.atelier_verified_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result',args)).rows[0].result
async function grade(user,q,attempt){return call('practice_submit',user,q.path,q.questId,q.revision,JSON.stringify(attempt.questions),JSON.stringify(attempt.expected),JSON.stringify(attempt.answers))}
try{
 await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('"+A+"'),('"+B+"');")
 for(const f of ['20261227153200_verified_progress.sql','20261227153201_verified_catalog.sql','20261231041200_unified_practice_verification.sql'])await db.exec(await readFile('supabase/migrations/'+f,'utf8'))
 await db.exec('set role authenticated');await assert.rejects(grade(A,first,valid.attempt));await db.exec('reset role;set role anon');await assert.rejects(grade(A,first,valid.attempt));await db.exec('reset role;set role service_role')
 const second=GENERATED_CATALOG.filter(q=>q.path==='aptitude')[1]
 const secondAttempt=(await render(second,second.objectives.map(()=>0))).attempt
 assert.equal((await grade(A,second,secondAttempt)).status,409)
 const wrong=structuredClone(valid.attempt);const k=Object.keys(wrong.answers)[0];wrong.answers[k]='__incorrect__'
 const missed=await grade(A,first,wrong);assert.equal(missed.passed,false);assert.equal(missed.earnedXp,0)
 const partial=structuredClone(valid.attempt);delete partial.answers[k];assert.equal((await grade(A,first,partial)).status,400)
 const races=await Promise.all([grade(A,first,valid.attempt),grade(A,first,valid.attempt)])
 assert.equal(races.reduce((sum,x)=>sum+x.earnedXp,0),first.xp)
 assert(races.every(x=>x.passed&&x.verifiedXp===first.xp))
 assert.equal((await grade(A,first,valid.attempt)).earnedXp,0)
 assert.equal((await call('status',B)).verifiedXp,0)
 for(const path of ['c','cpp']){
  const q=GENERATED_CATALOG.find(q=>q.path===path),attempt=(await render(q,q.objectives.map(()=>0))).attempt
  const result=await grade(B,q,attempt);assert.equal(result.passed,true);assert.equal(result.earnedXp,q.xp)
 }
 assert.equal((await call('status',A)).verifiedXp,first.xp)
 const board=await call('leaderboard',A);assert.equal(board.entries.length,2)
 assert(board.entries.every(e=>/^Learner [0-9a-f]{8}$/.test(e.displayName)&&Object.keys(e).sort().join(',')==='completedCount,displayName,rank,verifiedXp'))
 for(const [path,user] of [['c','10000000-1000-4000-8000-100000000033'],['cpp','10000000-1000-4000-8000-100000000044']]){
  await db.exec('reset role'); await db.query('insert into auth.users values ($1)',[user]); await db.exec('set role service_role')
  const quests=GENERATED_CATALOG.filter(q=>q.path===path); assert.equal(quests.length,6)
  let total=0
  for(const q of quests){
   const quest=getQuestById(q.questId), answers=Object.fromEntries(quest.objectives.map(o=>[o.id,o.answer.expected]))
   assert.equal(validateAnswers(quest,answers).overallVerdict,'pass',q.questId)
   const {attempt}=await render(q,q.objectives.map(()=>0))
   if(quest.objectives.length>1){
    const wrong=structuredClone(attempt);wrong.answers[Object.keys(wrong.answers)[0]]='wrong'
    assert.equal((await grade(user,q,wrong)).earnedXp,0);assert.equal((await call('status',user)).verifiedXp,total)
   }
   const award=await grade(user,q,attempt);total+=q.xp;assert.equal(award.passed,true,q.questId);assert.equal(award.earnedXp,q.xp);assert.equal(award.verifiedXp,total)
  }
  assert.equal((await call('status',user)).nextQuestByPath[path],null)
 }
 console.log('PASS all 12 C/C++ quests including multi-objective boss wrong/retry and exact local/SQL grading.')
 console.log('PASS unified SQL: direct RPC authorization, prerequisites, malformed and wrong answers, exactly-once replay/concurrent award, independent C and C++ paths, separate account scores.')
}finally{await db.close()}
