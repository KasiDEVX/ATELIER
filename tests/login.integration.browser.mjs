// Isolated browser verification: all auth and database calls are synthetic.
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const fake = 'http://127.0.0.1:59998'
process.env.VITE_SUPABASE_URL = fake
process.env.VITE_SUPABASE_ANON_KEY = 'synthetic-test-only'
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
 const [server,origin]=await launchServer('google,facebook')
 try{
  const {page,calls,errors}=await newPage(origin)
  await page.goto(origin);await heading(page,'Welcome to Atelier')
  await mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/signin-desktop.png'});await page.setViewportSize({width:375,height:812});await page.screenshot({path:'test-results/signin-mobile.png',fullPage:true});await page.getByLabel('Email',{exact:true}).focus();await page.keyboard.press('Tab');assert.match(await page.evaluate(()=>document.activeElement.textContent),/Forgot password/);await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'signin-password')
  for(const width of [1360,375,320]){await page.setViewportSize({width,height:850});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);await page.getByRole('button',{name:/Switch to .* mode/}).click();await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)}
  await page.getByRole('button',{name:/New to Atelier/}).click();await heading(page,'Create your account');await page.getByLabel('Password',{exact:true}).fill('test-password');await page.getByRole('button',{name:'Show password'}).click();assert.equal(await page.locator('#signin-password').getAttribute('type'),'text');await page.getByRole('button',{name:/Already have/}).click();assert.equal(await page.locator('#signin-password').inputValue(),'');assert.equal(await page.locator('#signin-password').getAttribute('type'),'password')
  await login(page,'wrong-password');await page.getByRole('alert').getByText(/Email or password is incorrect/).waitFor();assert.equal(calls.filter(c=>c.url.pathname==='/auth/v1/token').length,1)
  await page.getByRole('button',{name:'Forgot password?'}).click();await heading(page,'Reset your password');await page.getByRole('button',{name:'Send reset link'}).click();await page.getByRole('status').getByText(/If an account matches/).waitFor();assert.equal(calls.find(c=>c.url.pathname==='/auth/v1/recover').url.searchParams.get('redirect_to'),origin+'/?auth_flow=recovery')
  await page.getByRole('button',{name:'Back to sign in'}).click();await page.getByRole('button',{name:/New to Atelier/}).click();await page.getByLabel('Password',{exact:true}).fill('test-password');await page.getByRole('button',{name:'Create account',exact:true}).click();await page.getByRole('status').getByText(/Check your email/).waitFor()
  await login(page,'test-password');await page.getByText('C Programming',{exact:true}).waitFor();assert(calls.some(c=>c.url.pathname==='/rest/v1/user_progress'));assert.deepEqual(errors,[]);await page.close()
  for(const provider of ['google','facebook']){const {page,calls}=await newPage(origin);await page.goto(origin);await heading(page,'Welcome to Atelier');await page.getByRole('button',{name:new RegExp('Continue with '+provider,'i')}).click();await page.getByRole('alert').getByText(/Social sign-in was interrupted/).waitFor();const call=calls.find(c=>c.url.pathname==='/auth/v1/authorize');assert.equal(call.url.searchParams.get('provider'),provider);assert.equal(call.url.searchParams.get('redirect_to'),origin+'/');await page.close()}
  const returning=await newPage(origin,{returning:true});await returning.page.goto(origin);await heading(returning.page,'Welcome to Atelier');await login(returning.page,'test-password');await returning.page.getByText('Returning learner',{exact:false}).first().waitFor();assert.equal(await returning.page.getByText('C Programming',{exact:true}).count(),0);await returning.page.close()
  const recovery=await newPage(origin);await recovery.page.goto(origin+'/?auth_flow=recovery#access_token='+access+'&refresh_token=fake-refresh&expires_in=3600&token_type=bearer&type=recovery');await heading(recovery.page,'Set a new password');assert(!recovery.calls.some(c=>c.url.pathname==='/rest/v1/user_progress'));await recovery.page.getByLabel('New password',{exact:true}).fill('new-password');await recovery.page.getByLabel('Confirm password',{exact:true}).fill('other-password');await recovery.page.getByRole('button',{name:'Save new password'}).click();await recovery.page.getByRole('alert').getByText(/do not match/).waitFor();await recovery.page.getByLabel('Confirm password',{exact:true}).fill('new-password');await recovery.page.getByRole('button',{name:'Save new password'}).click();await recovery.page.getByText('C Programming',{exact:true}).waitFor();assert(recovery.calls.some(c=>c.url.pathname==='/auth/v1/user'&&c.method==='PUT'));await recovery.page.close()
  const invalid=await newPage(origin);await invalid.page.goto(origin+'/?auth_flow=recovery');await heading(invalid.page,'Welcome to Atelier');await invalid.page.getByRole('alert').getByText(/invalid or expired/).waitFor();assert(!invalid.calls.some(c=>c.url.pathname==='/rest/v1/user_progress'));await invalid.page.close()
  const cancelled=await newPage(origin);await cancelled.page.goto(origin+'/?auth_flow=recovery#access_token='+access+'&refresh_token=fake-refresh&expires_in=3600&token_type=bearer&type=recovery');await heading(cancelled.page,'Set a new password');await cancelled.page.getByRole('button',{name:'Return to sign in'}).click();await heading(cancelled.page,'Welcome to Atelier');assert(!cancelled.calls.some(c=>c.url.pathname==='/rest/v1/user_progress'));await cancelled.page.close()
  console.log('PASS login/register/reset, responsive themes, OAuth redirect/cancel, new and returning user routing, recovery gate and invalid/cancelled recovery')
 }finally{await server.close()}
 const [disabled,origin2]=await launchServer('');try{const {page}=await newPage(origin2);await page.goto(origin2);await heading(page,'Welcome to Atelier');assert.equal(await page.getByRole('button',{name:/Continue with (Google|Facebook)/}).count(),0);await page.close();console.log('PASS unconfigured providers hidden')}finally{await disabled.close()}
}finally{await browser?.close()}
