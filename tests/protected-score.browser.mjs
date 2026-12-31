import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
process.env.VITE_SUPABASE_URL='http://127.0.0.1:65439'
process.env.VITE_SUPABASE_ANON_KEY='synthetic-public-key'
const api=process.env.VITE_SUPABASE_URL
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
const good='<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Observing bees</title></head><body><h1>Early spring</h1><p>The first mason bee visited our balcony today.</p><img src="spring.png" alt="A blue bee resting on cherry blossoms"></body></html>'
let browser
try{
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({channel:'chromium'})
 const page=await browser.newPage({viewport:{width:1360,height:900},reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const account='protected-frontend-fixture',progressKey='atelier_progress_'+account
 let xp=0,attempts=0,fail=true
 const credited=[],bonuses=[]
 const status=()=>({xp,level:Math.floor(xp/250)+1,creditedQuestIds:[...credited],bonusAchievementIds:[...bonuses]})
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin===origin){
   if(url.pathname==='/src/contexts/AuthContext.tsx')return route.fulfill({contentType:'application/javascript',body:`const user={id:${JSON.stringify(account)},email:'synthetic@example.test'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false,recoveryMode:false})`})
   return route.continue()
  }
  if(url.origin!==api)return route.abort()
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info,prefer,accept,accept-profile,content-profile','access-control-allow-methods':'GET,POST,OPTIONS','content-type':'application/json'}
  const reply=(json,status=200)=>route.fulfill({status,headers,json})
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
  if(url.pathname.startsWith('/rest/v1/'))return req.method()==='GET'?reply({code:'PGRST116'},406):reply({})
  if(url.pathname!=='/functions/v1/score-progress')return reply({},404)
  assert.equal(req.headers()['authorization'],'Bearer synthetic-token')
  const body=req.postDataJSON()
  if(body.action==='status')return reply(status())
  if(body.action==='leaderboard')return reply({entries:[{rank:1,displayName:'Learner deadbeef',xp:5255,level:22,isYou:false},{rank:2,displayName:'Learner cafebabe',xp,level:Math.floor(xp/250)+1,isYou:true}]})
  assert.deepEqual(Object.keys(body).sort(),['action','code','language','questId'])
  assert.equal(body.questId,'html-01');assert.equal(body.code,good);assert.equal(body.language,'html')
  attempts++
  if(fail){fail=false;return reply({},503)}
  xp=200;credited.push('html-01');bonuses.push('ach-prog-001','ach-html-001')
  return reply({...status(),earnedXp:200,earnedAchievementIds:[...bonuses]})
 })
 await page.addInitScript(({progressKey})=>{
  if(!localStorage.getItem(progressKey))localStorage.setItem(progressKey,JSON.stringify({version:4,updatedAt:new Date().toISOString(),profileCompleted:true,displayName:'Frontend fixture',chosenPath:'frontend',level:777,xp:999999,activeQuest:'html-01',completedQuests:[],completedBossQuests:[],unlockedAchievements:[],submissions:{},stats:{}}))
 },{progressKey})
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),progressKey)
 const click=name=>page.getByRole('button',{name,exact:true}).filter({visible:true}).first().click()
 await page.goto(origin)
 await page.getByRole('heading',{name:/Welcome/}).waitFor()
 await page.getByRole('heading',{name:'My week',exact:true}).waitFor()
 await page.getByText('Best sign-in streak',{exact:true}).waitFor()
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).xp===0,progressKey)
 await click('Start quest')
 await page.locator('textarea').filter({visible:true}).first().fill(good)
 await click('Check solution')
 await page.getByRole('button',{name:/Complete quest/}).waitFor()
 assert.equal((await read()).xp,0);assert.equal(attempts,0)
 await page.getByRole('button',{name:/Complete quest/}).click()
 await page.getByText(/XP service unavailable/).waitFor()
 assert.equal((await read()).xp,0)
 assert.equal((await read()).completedQuests.length,0)
 await page.getByRole('button',{name:/Complete quest/}).click()
 const dialog=page.getByRole('dialog')
 await dialog.getByRole('heading',{name:'Quest complete!'}).waitFor()
 assert.equal((await read()).xp,200)
 assert.equal((await read()).completedQuests.length,1)
 assert((await read()).unlockedAchievements.includes('ach-html-001'))
 await dialog.getByRole('button',{name:'Review my work'}).click()
 await page.getByRole('navigation',{name:'Primary'}).getByRole('button',{name:'Leaderboard',exact:true}).click()
 const board=page.getByRole('list',{name:'Community leaderboard'})
 await board.getByText('Learner deadbeef').waitFor()
 assert.equal(await page.getByText('My week',{exact:true}).count(),0)
 assert.equal(await page.getByText('Best sign-in streak',{exact:true}).count(),0)
 assert.match(await board.innerText(),/5,255/)
 assert.match(await board.innerText(),/200/)
 assert.equal(await board.getByText('You',{exact:true}).count(),1)
 assert.doesNotMatch(await board.innerText(),/verified|historical|quest/i)
 await page.setViewportSize({width:320,height:700})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS protected frontend browser: forged local XP corrected, source checked, failure retains draft without XP, retry earns quest and badge bonuses, desktop/mobile simple leaderboard.')
}finally{await browser?.close();await server.close()}
