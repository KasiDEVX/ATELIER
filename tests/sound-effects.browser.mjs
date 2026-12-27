// Isolated browser verification: all auth and database calls are synthetic.
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const fake = 'http://127.0.0.1:59998'
process.env.VITE_SUPABASE_URL = fake
process.env.VITE_SUPABASE_ANON_KEY = 'synthetic-test-only'
process.env.VITE_GEMINI_API_KEY = ''
const user = {id:'00000000-0000-4000-8000-000000000001', aud:'authenticated', role:'authenticated', email:'learner@example.com',created_at:'2026-12-01T00:00:00Z',app_metadata:{provider:'email'},user_metadata:{},identities:[]}
const access = ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',Buffer.from(JSON.stringify({sub:user.id,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'fake-signature'].join('.')
const session = {access_token:access,refresh_token:'fake-refresh',token_type:'bearer',expires_in:3600,user}
let browser
async function launchServer(flags){process.env.VITE_OAUTH_PROVIDERS=flags;const s=await createServer({ server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});await s.listen();return [s,'http://127.0.0.1:'+s.httpServer.address().port]}
async function newPage(origin,opts={}){
 const page=await browser.newPage({viewport:{width:1360,height:850}})
 page.setDefaultTimeout(10000)
 const errors=[], calls=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()); if(url.origin===origin)return route.continue(); if(url.origin!==fake)return route.abort();
  const method=route.request().method(), body=route.request().postDataJSON() || {};calls.push({url,method,body})
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PUT,OPTIONS','content-type':'application/json'}
  const json=(value,status=200)=>route.fulfill({status,headers,body:JSON.stringify(value)})
  if(method==='OPTIONS')return route.fulfill({status:204,headers})
  if(url.pathname==='/auth/v1/authorize')return route.fulfill({status:302,headers:{location:origin+'/?error=access_denied&error_code=cancelled'}})
  if(url.pathname==='/auth/v1/token'){await new Promise(r=>setTimeout(r,300));return body.password==='wrong-password'?json({error_code:'invalid_credentials',code:'invalid_credentials',message:'Invalid login credentials'},400):json(session)}
  if(url.pathname==='/auth/v1/signup')return json(user)
  if(url.pathname==='/auth/v1/recover')return json({})
  if(url.pathname==='/auth/v1/user')return json(user)
  if(url.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers})
  if(url.pathname==='/rest/v1/user_progress')return method==='GET'?(opts.returning?json({progress:{profileCompleted:true,displayName:'Returning learner',chosenPath:'frontend',xp:100,activeQuest:'html-01'},updated_at:'2099-01-01T00:00:00Z'}):json({code:'PGRST116',message:'No rows'},406)):route.fulfill({status:201,headers})
  return json([])
 })
 return {page,calls,errors}
}
const heading=(page,name)=>page.getByRole('heading',{name,exact:true}).waitFor()
const login=async(page,password)=>{await page.getByLabel('Email',{exact:true}).fill('learner@example.com');await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click()}
try {
 browser=await chromium.launch({channel:'chromium'})
 const [server,origin]=await launchServer('')
 try {
   const manifest = await server.transformRequest('/src/lib/soundAssetUrls.ts')
   assert.ok(manifest.code.includes('soundAssetUrls'))
   assert.ok(!manifest.code.includes('glob('), 'Vite manifest must be expanded at build')
   const {page,errors}=await newPage(origin,{returning:true})
   await page.goto(origin)
   const decoded = await page.evaluate(async () => {
     const { soundAssetUrls } = await import('/src/lib/soundAssetUrls.ts')
     return Promise.all(Object.entries(soundAssetUrls).map(([name,url]) => new Promise((resolve,reject) => {
       const audio = new Audio()
       audio.preload = 'metadata'
       audio.onloadedmetadata = () => resolve({name:name.split('/').pop(),duration:audio.duration})
       audio.onerror = () => reject(new Error('Cannot decode ' + name))
       audio.src = url
     })))
   })
   assert.deepEqual(decoded.map(item=>item.name).sort(),['achievement.mp3','correct.mp3','incorrect.mp3','quest-complete.mp3','rank-up.mp3'])
   assert.ok(decoded.every(item=>Number.isFinite(item.duration)&&item.duration>0&&item.duration<2.5),'Gemini clips decode as short effects')
   await heading(page,'Welcome to Atelier')
   await login(page,'test-password')
   const account=page.getByRole('button',{name:'Account for Returning learner'})
   await account.waitFor()
   await account.click()
   const toggle=page.getByRole('switch',{name:'Sound effects'})
   await toggle.waitFor()
   assert.equal(await toggle.getAttribute('aria-checked'),'true')
   await toggle.focus()
   await page.keyboard.press('Space')
   assert.equal(await toggle.getAttribute('aria-checked'),'false')
   assert.equal(await page.evaluate(()=>localStorage.getItem('atelier:sound-muted')),'true')
   await page.reload()
   await account.waitFor()
   await account.click()
   assert.equal(await toggle.getAttribute('aria-checked'),'false')
   await page.setViewportSize({width:375,height:812})
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375)
   await toggle.click()
   assert.equal(await toggle.getAttribute('aria-checked'),'true')
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS real account menu switch, keyboard, reload, mobile and Vite manifest')
 }finally{await server.close()}
}finally{await browser?.close()}
