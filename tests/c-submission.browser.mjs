// Signed-in browser regression with synthetic Auth and API. No external service is contacted.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'
process.env.VITE_SUPABASE_URL='http://127.0.0.1:65439'
process.env.VITE_SUPABASE_ANON_KEY='synthetic-public-key'
const api=process.env.VITE_SUPABASE_URL
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
let browser
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({channel:'chromium'})
 const pathBank={c:[['2 1'],['odd'],['9'],['-2'],['9 4'],['7','15','3 3']],cpp:[['11'],['For 5'],['4 20'],['10'],['8 4'],['3 5','7 5','18']]}
 for(const [scenario,bank] of [...Object.entries(pathBank),['unavailable',[['2 1']]],['reject',[['2 1']]]]){
  const path=scenario==='cpp'?'cpp':'c',fallback=scenario==='unavailable'||scenario==='reject'
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  page.setDefaultTimeout(15000)
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  const user='cpp-submit-'+scenario, progressKey='atelier_progress_'+user
  const questId=i=>i===5?path+'-boss':path+'-0'+(i+1)
  const completed=[],calls=[],credited=[];let mode=fallback?scenario:'ok',xp=0,scoreXp=0
  const status=()=>({verifiedXp:xp,completedQuestIds:[...completed],nextQuestByPath:{aptitude:'apt-01',c:'c-01',cpp:'cpp-01',[path]:completed.length<6?questId(completed.length):null}})
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url())
   if(url.origin===origin){
    if(url.pathname==='/src/contexts/AuthContext.tsx')return route.fulfill({contentType:'application/javascript',body:`const user={id:${JSON.stringify(user)},email:'synthetic@example.com'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false,recoveryMode:false})`})
    return route.continue()
   }
   if(url.origin!==api)return route.abort('blockedbyclient')
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info,prefer,accept,accept-profile,content-profile','access-control-allow-methods':'GET,POST,OPTIONS','content-type':'application/json'}
   const reply=(data,code=200)=>route.fulfill({status:code,headers,json:data})
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
   if(url.pathname.startsWith('/rest/v1/'))return req.method()==='GET'?reply({code:'PGRST116'},406):reply({})
   if(url.pathname==='/functions/v1/score-progress'){
    const body=req.postDataJSON()
    const protectedStatus=()=>({xp:scoreXp,level:Math.floor(scoreXp/250)+1,creditedQuestIds:[...credited],bonusAchievementIds:credited.length?['ach-prog-001']:[]})
    if(body.action==='status')return reply(protectedStatus())
    assert.equal(body.action,'complete');assert.deepEqual(Object.keys(body).sort(),['action','questId'])
    assert(completed.includes(body.questId));if(credited.includes(body.questId))return reply({...protectedStatus(),earnedXp:0,earnedAchievementIds:[]})
    const first=credited.length===0;credited.push(body.questId);const earn=first?100:50;scoreXp+=earn
    return reply({...protectedStatus(),earnedXp:earn,earnedAchievementIds:first?['ach-prog-001']:[]})
   }
   if(url.pathname!='/functions/v1/verified-progress')return reply({},404)
   const body=req.postDataJSON();assert.equal(req.headers()['authorization'],'Bearer synthetic-token')
   if(body.action==='status')return mode==='unavailable'?reply({},503):reply(status())
   assert.equal(body.action,'practice');assert.equal(body.path,path);calls.push(body)
   if(mode==='reject')return reply({...status(),passed:false,earnedXp:0})
   if(mode==='unavailable')return reply({},503)
   const which=completed.length
   assert.equal(body.questId,questId(which));assert.deepEqual(body.answers.map(a=>a.answer),bank[which]);assert(body.answers.every(a=>a.variant===0&&/^[0-9a-f]{64}$/.test(a.fingerprint)))
   completed.push(body.questId);xp+=50
   return reply({...status(),passed:true,earnedXp:50})
  })
  await page.addInitScript(({progressKey,path})=>{
   if(!localStorage.getItem(progressKey))localStorage.setItem(progressKey,JSON.stringify({version:4,updatedAt:new Date().toISOString(),profileCompleted:true,displayName:'Practice fixture',chosenPath:path,level:1,xp:0,activeQuest:path+'-01',completedQuests:[],completedBossQuests:[],unlockedAchievements:[],submissions:{},stats:{}}))
  },{progressKey,path})
  const click=name=>page.getByRole('button',{name,exact:true}).filter({visible:true}).first().click()
  const readProgress=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),progressKey)
  const next=()=>page.getByRole('dialog').getByRole('button',{name:'Next quest',exact:true}).click()
  const start=()=>page.getByRole('button',{name:/^(Start|Continue) quest$/}).first().click()
  await page.goto(origin);await start()
  for(let i=0;i<bank.length;i++){
   await page.getByText(mode==='unavailable'?'XP validation unavailable':'Ready to earn XP',{exact:true}).waitFor()
   const before=await readProgress()
   const field=page.locator('.answer-area textarea')
   await field.fill('wrong')
   await click('Check answer')
   await page.locator('.answer-area [role=status]').getByText('Try again',{exact:true}).waitFor()
   assert.equal((await readProgress()).xp,before.xp)
   assert.equal(calls.length,i)
   for(let j=0;j<bank[i].length;j++){
    await field.fill(bank[i][j]);await click('Check answer')
    await page.locator('.answer-area [role=status]').getByText('Correct',{exact:true}).waitFor()
    if(j<bank[i].length-1)await click('Next question')
   }
   if(bank[i].length>1)await click('Submit all answers')
   if(mode==='reject'){
    await page.getByRole('alert').getByText(/server could not verify/).waitFor()
    assert.equal((await readProgress()).xp,before.xp);assert.equal(xp,0)
    await click('Edit checked answers');assert.equal(await field.isEnabled(),true)
    await click('Check answer');await page.getByRole('alert').getByText(/server could not verify/).waitFor()
   }
   if(fallback){
    assert.equal((await readProgress()).xp,before.xp)
    await click('Save practice only (no XP)')
   }
   await page.getByRole('button',{name:/Complete quest/i}).click()
   await page.getByRole('dialog').waitFor().catch(async e=>{console.log('FAILED',path,i,await readProgress(),await page.locator('body').innerText());throw e})

   const after=await readProgress()
   assert([...after.completedQuests,...after.completedBossQuests].includes(questId(i)))
   assert.equal(after.submissions[questId(i)].validationResult.overallVerdict,'pass')
   if(fallback)assert.equal(after.xp,before.xp);else assert(after.xp>before.xp)
   assert.equal(calls.length,fallback?(mode==='reject'?2:0):i+1)
   if(i<bank.length-1)await next()
  }
  assert.equal(completed.length,fallback?0:6);assert.equal(credited.length,fallback?0:6);if(fallback)assert.equal(xp,0);assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('PASS signed-in mobile submission, wrong retry, correct local and mock verified grading, all 12 C/C++ quests (including both multi-answer bosses), rejection edit/recheck, and known-unavailable practice-only completion without verified XP.')
}finally{await browser?.close();await server.close()}
