import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({entryPoints:['supabase/functions/score-progress/handler.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {createScoreHandler}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'))
const user='10000000-0000-4000-8000-000000000010'
let rpcCalls=[],validCode=false
const handler=createScoreHandler({
 allowedOrigins:new Set(['https://atelierforge.vercel.app']),
 authenticate:async t=>t==='synthetic'?user:null,
 validateFrontend:async(id,code,lang)=>{assert.equal(id,'html-01');assert.equal(lang,'html');return validCode&&code==='source'},
 rpc:async(name,p)=>{
  assert.equal(p.p_user_id,user);rpcCalls.push({name,p})
  if(name==='status')return {xp:5235,level:21,creditedQuestIds:['html-01'],bonusAchievementIds:['ach-prog-001'],userId:user}
  if(name==='leaderboard')return {entries:[{rank:1,displayName:'Learner deadbeef',xp:5235,level:21,isYou:true,email:'PRIVATE',userId:user}]}
  if(name==='begin')return {already:false,path:'frontend'}
  assert.equal(p.p_frontend_pass,true)
  return {xp:5435,level:22,creditedQuestIds:['html-01'],bonusAchievementIds:['ach-prog-001'],earnedXp:200,earnedAchievementIds:['ach-prog-001'],email:'PRIVATE'}
 }
})
const request=(body,headers={})=>new Request('https://fixture.invalid/score-progress',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer synthetic',origin:'https://atelierforge.vercel.app',...headers},body:JSON.stringify(body)})
assert.equal((await handler(request({action:'status'},{authorization:'Bearer forged'}))).status,401)
assert.equal((await handler(request({action:'leaderboard'},{origin:'https://evil.invalid'}))).status,403)
for(const body of [{action:'status',userId:user},{action:'complete',questId:'html-01',xp:999999},{action:'complete',questId:'html-01',passed:true},{action:'complete',questId:'html-01',code:'x',language:'js'},{action:'complete',questId:'html-01',code:'x'.repeat(24001),language:'html'}])assert.equal((await handler(request(body))).status,400)
assert.equal(rpcCalls.length,0)
let r=await handler(request({action:'status'}));assert.deepEqual(await r.json(),{xp:5235,level:21,creditedQuestIds:['html-01'],bonusAchievementIds:['ach-prog-001']})
r=await handler(request({action:'leaderboard'}));assert.deepEqual(await r.json(),{entries:[{rank:1,displayName:'Learner deadbeef',xp:5235,level:21,isYou:true}]})
r=await handler(request({action:'complete',questId:'html-01',code:'source',language:'html'}));assert.equal(r.status,400);assert(!rpcCalls.some(c=>c.name==='finish'))
validCode=true
r=await handler(request({action:'complete',questId:'html-01',code:'source',language:'html'}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.earnedXp,200);assert.deepEqual(out.earnedAchievementIds,['ach-prog-001']);assert(!('email'in out))
assert.deepEqual(Object.keys(rpcCalls.at(-1).p).sort(),['p_frontend_pass','p_quest_id','p_user_id'])
console.log('PASS score handler auth, strict payload, size, source validation before award, pseudonymous response redaction and server-only XP.')
