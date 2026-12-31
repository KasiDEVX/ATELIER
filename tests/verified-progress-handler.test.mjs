import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
const result=await build({entryPoints:['supabase/functions/verified-progress/handler.ts'],platform:'node',format:'esm',bundle:true,write:false})
const {createVerifiedHandler}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'))
const A='00000000-0000-4000-8000-000000000011',Q='22222222-2222-4222-8222-222222222222'
const status={verifiedXp:40,legacyXp:50,legacyQuestIds:['c-01'],completedQuestIds:['apt-01'],nextQuestByPath:{aptitude:'apt-02',c:'c-01',cpp:'cpp-01'}}
let calls=[],fail=false,errorCode=0
const handler=createVerifiedHandler({
 allowedOrigins:new Set(['https://atelierforge.vercel.app']),
 authenticate:async token=>token==='synthetic-token'?A:null,
 dispatch:async(user,action)=>{
  calls.push({user,action})
  if(fail)throw new Error('Sensitive server details')
  if(errorCode)return {status:errorCode,error:'Sensitive backend details'}
  if(action.action==='status')return {...status,secret:'PRIVATE'}
  if(action.action==='start')return {attemptId:Q,questId:'apt-02',title:'Test',expiresAt:'2030-01-01T00:00:00Z',questions:[{id:Q,description:'What?',kind:'choice',choices:['yes','no'],expected:'yes',hint:'SENSITIVE'}],secret:'SENSITIVE'}
  if(action.action==='submit')return {...status,passed:true,earnedXp:40,expected:'SENSITIVE'}
  return {entries:[{rank:1,displayName:'Learner deadbeef',verifiedXp:40,legacyXp:50,completedCount:2,userId:A,email:'PRIVATE'}]}
 }
})
const req=(body,headers={})=>new Request('https://fixture.invalid/verified-progress',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer synthetic-token',origin:'https://atelierforge.vercel.app',...headers},body:typeof body==='string'?body:JSON.stringify(body)})
assert.equal((await handler(new Request('https://fixture.invalid/verified-progress',{method:'OPTIONS',headers:{origin:'https://evil.invalid'}}))).status,403)
assert.equal((await handler(new Request('https://fixture.invalid/verified-progress',{method:'OPTIONS',headers:{origin:'https://atelierforge.vercel.app'}}))).status,204)
assert.equal((await handler(req({action:'status'},{authorization:''}))).status,401)
assert.equal((await handler(req({action:'status'},{authorization:'Bearer forged'}))).status,401)
assert.equal((await handler(req({action:'status'},{origin:'null'}))).status,403)
for(const bad of [
 {action:'status',userId:A},{action:'submit',attemptId:Q,answers:{[Q]:'yes'},earnedXp:999},
 {action:'submit',attemptId:Q,answers:{[Q]:'yes'},passed:true},{action:'start',path:'frontend'},
 {action:'start',path:'c',questId:'apt-01'},{action:'submit',attemptId:'malformed',answers:{[Q]:'yes'}},
 {action:'submit',attemptId:Q,answers:{[Q]:123}},{action:'submit',attemptId:Q,answers:{[Q]:'a'.repeat(1025)}},
 {action:'submit',attemptId:Q,answers:{'__proto__':'unsafe'}}
])assert.equal((await handler(req(bad))).status,400)
assert.equal((await handler(req('x'.repeat(17000)))).status,413)
assert.equal((await handler(req('{broken'))).status,400)
assert.equal(calls.length,0)
const stat=await handler(req({action:'status'}));assert.deepEqual(await stat.json(),status);assert.equal(stat.headers.get('cache-control'),'no-store')
const start=await handler(req({action:'start',path:'aptitude',questId:'apt-02'}))
assert.deepEqual(await start.json(),{attemptId:Q,questId:'apt-02',title:'Test',expiresAt:'2030-01-01T00:00:00Z',questions:[{id:Q,description:'What?',kind:'choice',choices:['yes','no']}]})
const sub=await handler(req({action:'submit',attemptId:Q,answers:{[Q]:'yes'}}));assert.deepEqual(await sub.json(),{...status,passed:true,earnedXp:40})
const board=await handler(req({action:'leaderboard'}));assert.deepEqual(await board.json(),{entries:[{rank:1,displayName:'Learner deadbeef',verifiedXp:40,legacyXp:50,completedCount:2}]})
assert.ok(calls.every(c=>c.user===A))
for(const code of [404,409,410,429,503]){errorCode=code;const response=await handler(req({action:'status'}));assert.equal(response.status,code);assert.ok(!(await response.text()).includes('Sensitive'))}
errorCode=0;fail=true;const failed=await handler(req({action:'status'}));assert.equal(failed.status,503);assert.ok(!(await failed.text()).includes('Sensitive'))
console.log('PASS verified handler: authentication, CORS, strict action/answer shape, forged identity/XP/verdict, body bounds, response key redaction, safe error messages.')
