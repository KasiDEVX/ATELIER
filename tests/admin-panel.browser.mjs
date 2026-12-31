import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const fake='http://127.0.0.1:59998'
process.env.VITE_SUPABASE_URL=fake
process.env.VITE_SUPABASE_ANON_KEY='synthetic-test'
const owner={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'owner@example.test',created_at:'2026-12-01T00:00:00Z',app_metadata:{provider:'email'},user_metadata:{},identities:[]}
const learner={...owner,id:'00000000-0000-4000-8000-000000000002',email:'learner@example.test',user_metadata:{role:'admin'}}
let tokenSequence=0
function session(user){return {access_token:['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',Buffer.from(JSON.stringify({sub:user.id,role:'authenticated',jti:String(++tokenSequence),exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'fake-signature'].join('.'),refresh_token:'fake-refresh',token_type:'bearer',expires_in:3600,user}}
const row={id:learner.id,email:learner.email,createdAt:owner.created_at,lastSignInAt:owner.created_at,emailConfirmed:true,updatedAt:owner.created_at,hasProgress:true,onboarded:true,chosenPath:'aptitude',xp:220,level:3,streak:2,studyMinutes:42,completedQuestIds:['apt-01'],achievementIds:[],activeQuest:'apt-01'}
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
let browser
try {
 await server.listen()
 const origin='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch(process.env.ADMIN_TEST_CHROMIUM?{executablePath:process.env.ADMIN_TEST_CHROMIUM,args:['--no-sandbox']}:{channel:'chromium'})
 async function open(user,allowed){
  const page=await browser.newPage({viewport:{width:1360,height:850}})
  page.setDefaultTimeout(30000)
  const calls=[], errors=[]
  let accessAllowed=allowed
  page.on('pageerror', e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/same key|duplicate key/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url())
   if(url.origin===origin)return route.continue()
   if(url.origin!==fake)return route.abort()
   const method=route.request().method(), payload=route.request().postDataJSON()||{}
   calls.push({path:url.pathname,method,payload})
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PUT,OPTIONS','content-type':'application/json'}
   const json=(data,status=200)=>route.fulfill({status,headers,body:JSON.stringify(data)})
   if(method==='OPTIONS')return route.fulfill({status:204,headers})
   if(url.pathname==='/auth/v1/token')return json(session(user))
   if(url.pathname==='/auth/v1/user')return json(user)
   if(url.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers})
   if(url.pathname==='/rest/v1/user_progress')return method==='GET'?json({progress:{profileCompleted:true,displayName:'Synthetic learner',chosenPath:'frontend',xp:100,activeQuest:'html-01'},updated_at:'2099-01-01T00:00:00Z'}):route.fulfill({status:201,headers})
   if(url.pathname.endsWith('/atelier_admin_access')){await new Promise(r=>setTimeout(r,300));return json(accessAllowed)}
   if(url.pathname.endsWith('/atelier_admin_learners'))return accessAllowed?json({overview:{registered:2,confirmed:2,signedIn7d:1,onboarded:1},matching:payload.p_search==='missing'?0:1,page:payload.p_page,learners:payload.p_search==='missing'?[]:[row]}):json({code:'42501',message:'Developer access required'},403)
   return json([])
  })
  await page.goto(origin)
  await page.getByLabel('Email',{exact:true}).fill(user.email)
  await page.getByLabel('Password',{exact:true}).fill('synthetic-password')
  await page.getByRole('button',{name:'Sign in',exact:true}).click()
  await page.getByRole('button',{name:'Learning paths',exact:true}).waitFor()
  return {page,calls,errors,revoke:()=>{accessAllowed=false}}
 }
 const admin=await open(owner,true)
 const {page,calls,errors}=admin
 await page.getByRole('button',{name:'Developer panel',exact:true}).click()
 await page.getByText('Registered accounts',{exact:true}).first().waitFor()
 await page.getByRole('button',{name:/learner@example\.test/}).click()
 await page.getByRole('heading',{name:'Learning paths',exact:true}).waitFor()
 await page.getByText('Practice XP',{exact:true}).waitFor()
 await page.setViewportSize({width:375,height:812})
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375)
 await page.setViewportSize({width:1360,height:850})
 await page.getByRole('searchbox').fill('missing')
 await page.getByRole('button',{name:'Search',exact:true}).click()
 await page.getByText('No matching accounts.').waitFor()
 await page.getByRole('button',{name:'Progress Inspector',exact:true}).click()
 await page.getByText(/Local test simulation only/).waitFor()
 // Exercise all five developer tabs and global navigation, including token refresh.
 const nav=async name=>page.getByRole('button',{name,exact:true}).filter({visible:true}).first().click()
 await nav('Validation Sandbox');await page.getByRole('heading',{name:'Validation Sandbox',exact:true}).waitFor()
 await nav('Achievement Tester');await page.getByRole('heading',{name:'Achievement Locks',exact:true}).waitFor()
 await nav('Quest Debugger');await page.getByRole('button',{name:'Mark Completed',exact:true}).first().waitFor()
 await nav('Learner overview');await page.getByText('Registered accounts',{exact:true}).first().waitFor()
 await page.getByRole('navigation',{name:'Primary'}).getByRole('button',{name:'Home',exact:true}).click();await page.getByRole('heading',{name:/^Welcome/}).waitFor()
 await nav('Developer panel');await page.getByText('Registered accounts',{exact:true}).first().waitFor();await page.waitForTimeout(400)
 console.log('Developer reentry counts',await page.getByText('Registered accounts',{exact:true}).count(),await page.locator('#study-main').count(),await page.getByRole('heading',{name:'Developer Mode',exact:true}).count())
 assert.equal(await page.getByText('Registered accounts',{exact:true}).count(),1,'one visible learner overview after navigation')
 for(const dest of ['Learning paths','Achievements','Leaderboard','My profile','Current quest','AI Mentor']){
  const link=page.getByRole('navigation',{name:'Primary'}).getByRole('button',{name:dest,exact:true});await link.click();assert.equal(await link.getAttribute('aria-current'),'page','navigate '+dest+' from developer');assert.equal(await page.getByRole('heading',{name:'Developer Mode',exact:true}).count(),0);await nav('Developer panel');await page.getByText('Registered accounts',{exact:true}).first().waitFor()
 }
 await nav('Progress Inspector');await page.getByRole('heading',{name:'Modify Progression',exact:true}).waitFor()
 await page.evaluate(async()=>{const {supabase}=await import('/src/lib/supabase.ts');const {error}=await supabase.auth.refreshSession();if(error)throw new Error('Synthetic refresh failed')})
 await page.waitForTimeout(1000)
 assert.equal(await page.getByRole('heading',{name:'Modify Progression',exact:true}).count(),1,'same-account token refresh must preserve active developer tab')
 await nav('Achievement Tester');await page.getByRole('heading',{name:'Achievement Locks',exact:true}).waitFor()
 await page.setViewportSize({width:375,height:812})
 await nav('Validation Sandbox');await page.getByRole('heading',{name:'Validation Sandbox',exact:true}).waitFor()
 await nav('Learner overview');await page.getByText('Registered accounts',{exact:true}).first().waitFor()
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375)
 const mobile=page.getByRole('navigation',{name:'Mobile'});await mobile.getByRole('button',{name:'Home',exact:true}).click();await page.getByRole('heading',{name:/^Welcome/}).waitFor();await mobile.getByRole('button',{name:'More',exact:true}).click();await mobile.getByRole('button',{name:'Developer panel',exact:true}).click();await page.getByText('Registered accounts',{exact:true}).first().waitFor();await mobile.getByRole('button',{name:'Learning paths',exact:true}).click();assert.equal(await page.getByRole('heading',{name:'Developer Mode',exact:true}).count(),0)
 await page.setViewportSize({width:1360,height:850});await nav('Developer panel')
 await nav('Progress Inspector')
 const inputs=page.locator('input[type=number]')
 await inputs.first().fill('2026')
 await page.getByRole('button',{name:'Update Stats'}).click()
 await page.getByText('Simulation stats updated.').waitFor()
 await page.waitForTimeout(2300)
 // Session login/activity can legitimately sync the signed-in owner's practice.
 // The local simulator must never write its edited XP or another learner's ID.
 for(const c of calls.filter(c=>c.path==='/rest/v1/user_progress'&&c.method==='POST')){
  for(const item of Array.isArray(c.payload)?c.payload:[c.payload]){
   assert.equal(item.user_id,owner.id,'must not write another account')
   assert.notEqual(item.progress?.xp,2026,'simulated XP must never sync')
  }
 }
 admin.revoke();await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await page.getByRole('heading',{name:/^Welcome/}).waitFor()
 assert.equal(await page.getByRole('button',{name:'Developer panel',exact:true}).count(),0,'revoked admin must lose navigation')
 assert.deepEqual(errors,[])
 await page.close()
 const denied=await open(learner,false)
 await denied.page.waitForTimeout(500)
 assert.equal(await denied.page.getByRole('button',{name:'Developer panel',exact:true}).count(),0,'editable metadata must not grant access')
 assert(!denied.calls.some(c=>c.path.endsWith('/atelier_admin_learners')))
 assert.deepEqual(denied.errors,[])
 await denied.page.close()
 console.log('PASS: all developer tabs and desktop/mobile navigation, one mounted panel, same-account refresh, revocation, mobile layout, search, isolated simulator, forged metadata denied')
}finally {await browser?.close();await server.close()}
