import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:65439'
process.env.VITE_SUPABASE_ANON_KEY = 'synthetic-public-key'
const origin = process.env.VITE_SUPABASE_URL
const auth = {
  name: 'synthetic-verified-auth', enforce: 'pre',
  resolveId(source) {
    if (source.endsWith('/contexts/AuthContext')) return '\0synthetic-verified-auth'
  },
  load(id) {
    if (id === '\0synthetic-verified-auth') return `
      import {createContext,createElement,useEffect,useContext,useState} from 'react';
      const Context=createContext(null);
      export function AuthProvider({children}){
        const [account,setAccount]=useState('a');
        useEffect(()=>{const switchAccount=()=>setAccount(x=>x==='a'?'b':'a');window.addEventListener('synthetic-account-switch',switchAccount);return()=>window.removeEventListener('synthetic-account-switch',switchAccount)},[]);
        const user={id:'synthetic-'+account};
        return createElement(Context.Provider,{value:{user,session:{user,access_token:'synthetic-'+account+'-token'},loading:false,recoveryMode:false}},children);
      }
      export const useAuth=()=>useContext(Context);
    `
  },
}
const server = await createServer({ plugins: [auth], server: { host: '127.0.0.1', port: 0, strictPort: false } })
let browser
try {
  await server.listen()
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch(process.env.VERIFIED_TEST_CHROMIUM
    ? {executablePath:process.env.VERIFIED_TEST_CHROMIUM,args:['--no-sandbox']}
    : { channel: 'chromium' })
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } })
  const calls = []
  let failStatus = true, failRanking = true, counter = 0, submitCounter = 0, delayA
  const A = {verifiedXp:100,legacyXp:55,legacyQuestIds:['apt-02'],completedQuestIds:['apt-01'],nextQuestByPath:{aptitude:'apt-09',c:'c-01',cpp:'cpp-01'}}
  const B = {verifiedXp:7,completedQuestIds:[],nextQuestByPath:{aptitude:'apt-01',c:'c-01',cpp:'cpp-01'}}
  const questions = [
    {id:'q-1',description:'Literal <script>window.injected=true</script> output',kind:'choice',choices:['One','Two']},
    {id:'q-2',description:'Exact output',kind:'text'},
  ]
  const entry = {rank:1,displayName:'<img src=x onerror="window.injected=true">',verifiedXp:100,legacyXp:55,completedCount:2}
  await page.route('**/*',async route=>{
    const req=route.request(), u=new URL(req.url())
    if (u.origin !== origin) {
      if (u.origin===new URL(url).origin) return route.continue()
      return route.abort('blockedbyclient')
    }
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info','access-control-allow-methods':'POST,OPTIONS','content-type':'application/json'}
    if (req.method()==='OPTIONS') return route.fulfill({status:204, headers})
    assert.equal(u.pathname,'/functions/v1/verified-progress')
    const body=req.postDataJSON(), token=req.headers()['authorization']
    assert.match(token,/^Bearer synthetic-[ab]-token$/)
    const account=token.includes('-b-')?'b':'a'
    calls.push({body,account})
    const respond=(data,status=200)=>route.fulfill({status,headers,body:JSON.stringify(data)})
    const keys={
      status:['action'],leaderboard:['action'],start:['action','path','questId'],submit:['action','answers','attemptId']
    }
    assert.deepEqual(Object.keys(body).sort(),keys[body.action].sort(), 'request must contain only allowed fields')
    const state=account==='a'?A:B
    if(body.action==='status'){
      if(account==='a'&&failStatus){failStatus=false;return respond({},503)}
      return respond(state)
    }
    if(body.action==='leaderboard'){
      if(failRanking){failRanking=false;return respond({},503)}
      return respond({entries:[{...entry,verifiedXp:A.verifiedXp}]})
    }
    if(body.action==='start'){
      assert.equal(body.questId,state.nextQuestByPath[body.path])
      counter++
      return respond({attemptId:'attempt-'+counter,questId:body.questId,title:'Challenge '+counter,
        expiresAt:new Date(Date.now()+600000).toISOString(),questions})
    }
    if(body.action==='submit'){
      submitCounter++
      assert.deepEqual(body.answers,{'q-1':'One','q-2':'result'})
      if(submitCounter===1)return respond({...state,passed:false,earnedXp:0})
      if(submitCounter===2)return respond({},410)
      if(submitCounter===3){
        // Commit happened but the reply was lost. Retry must use the same attempt.
        A.verifiedXp=120;A.completedQuestIds.push('c-01');A.nextQuestByPath.c='c-02'
        return respond({},503)
      }
      if(submitCounter===4){
        assert.equal(body.attemptId,calls.filter(x=>x.body.action==='submit')[2].body.attemptId)
        return respond({...A,passed:true,earnedXp:0})
      }
      await new Promise(resolve=>{delayA=resolve})
      return respond({...A,passed:true,verifiedXp:120,earnedXp:0})
    }
    return respond({},400)
  })
  await page.goto(new URL('/tests/verified-community.fixture.html',url).href)
  await page.getByText('2 quests completed',{exact:false}).waitFor()
  assert.match(await page.locator('body').innerText(),/9999 XP/)
  await page.getByRole('button',{name:'Community',exact:true}).click()
  await page.getByRole('button',{name:'Retry verified status'}).waitFor()
  assert.equal(await page.getByTestId('verified-xp').innerText(),'—')
  assert.equal(await page.getByRole('button',{name:'Start verified challenge'}).count(),0)
  await page.getByText('Rankings unavailable.',{exact:false}).waitFor()
  await page.getByRole('button',{name:'Retry verified status'}).click()
  await page.getByTestId('verified-xp').filter({hasText:'100'}).waitFor()
  assert.equal(await page.getByTestId('ranking-xp').innerText(),'155')
  await page.getByText('55 historical XP',{exact:false}).waitFor()
  await page.getByRole('button',{name:'Refresh verified rankings'}).click()
  await page.getByText(entry.displayName,{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>window.injected),undefined)
  await page.getByLabel('Choose an eligible path').selectOption('c')
  async function startAndAnswer(){
    await page.getByRole('button',{name:'Start verified challenge'}).click()
    await page.getByText(questions[0].description,{exact:true}).waitFor()
    assert.equal(await page.evaluate(()=>window.injected),undefined)
    const submit=page.getByRole('button',{name:'Submit verified challenge'})
    assert.equal(await submit.isDisabled(),true)
    await page.getByRole('radio',{name:'One',exact:true}).check()
    await page.getByRole('textbox',{name:'Answer to question 2'}).fill('result')
    assert.equal(await submit.isEnabled(),true)
    await submit.click()
  }
  await startAndAnswer()
  await page.getByText('Challenge not passed',{exact:true}).waitFor()
  assert.equal(await page.getByTestId('verified-xp').innerText(),'100')
  await startAndAnswer()
  await page.getByText('This attempt has expired.',{exact:false}).waitFor()
  await page.getByRole('button',{name:'Start verified challenge'}).waitFor()
  await startAndAnswer()
  await page.getByText('The verified service is unavailable right now.',{exact:false}).waitFor()
  assert.equal(await page.getByTestId('verified-xp').innerText(),'100')
  assert.equal(await page.getByRole('textbox',{name:'Answer to question 2'}).inputValue(),'result')
  await page.getByRole('button',{name:'Submit verified challenge'}).click()
  await page.getByText('Already recorded. No additional verified XP was awarded.',{exact:true}).waitFor()
  assert.equal(await page.getByTestId('verified-xp').innerText(),'120')
  await startAndAnswer()
  while(!delayA) await new Promise(r=>setTimeout(r,25))
  await page.getByRole('button',{name:'Switch test account'}).click()
  await page.getByTestId('verified-xp').filter({hasText:'7'}).waitFor()
  delayA()
  await page.waitForTimeout(150)
  assert.equal(await page.getByTestId('verified-xp').innerText(),'7')
  assert.equal(await page.getByTestId('ranking-xp').innerText(),'7')
  assert.equal(await page.getByText('55 historical XP',{exact:false}).count(),0)
  assert.equal(await page.getByRole('button',{name:'Submit verified challenge'}).count(),0)
  assert.equal(await page.getByText('Verified challenge passed',{exact:true}).count(),0)
  // Personal stats still come from the separate untouched practice snapshot.
  await page.getByRole('button',{name:'My week',exact:true}).click()
  assert.match(await page.locator('body').innerText(),/9999 XP/)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile width overflow')
  console.log('PASS synthetic Verified UI: offline, server-owned ranking, escaped content, wrong/expired attempt, duplicate replay, account isolation, personal practice and mobile')
} finally { await browser?.close(); await server.close() }
