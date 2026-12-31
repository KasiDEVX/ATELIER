// Real learner flow, isolated from external accounts, auth and cloud sync.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {useFakeScoreEnvironment,makeFakeScoreService} from './protected-score-mock.mjs'
useFakeScoreEnvironment()
const fakeScore=makeFakeScoreService()
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
let browser
try {
  await server.listen()
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  browser=await chromium.launch({channel:'chromium'})
  const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'Asia/Kolkata'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return fakeScore.handle(route,'apt-learner')
    if(url.pathname==='/src/contexts/AuthContext.tsx')return route.fulfill({
      contentType:'application/javascript',
      body:"const user={id:'apt-learner',email:'practice@example.com'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false})"
    })
    return route.continue()
  })
  const click=async name=>page.getByRole('button',{name,exact:true}).filter({visible:true}).first().click()
  const pick=async text=>page.getByText(text,{exact:true}).first().click()
  const visible=async text=>page.getByText(text,{exact:true}).filter({visible:true}).first().waitFor()
  const stem=async()=>page.locator('#answer-prompt').innerText()
  const options=async()=>page.locator('.answer-area input[type=radio]').evaluateAll(rs=>rs.map(r=>r.value))
  const numeric=s=>Number(s.replaceAll(',','').match(/\d+(?:\.\d+)?/)[0])
  const nums=s=>(s.match(/\d[\d,]*(?:\.\d+)?/g)||[]).map(n=>Number(n.replaceAll(",","")))
  async function choose(correct,index) {
    const values=nums(await stem())
    const [a,b,c,d]=values
    const answer=[a*(1-b/100),c*b/(a+b),100*(b-a)/a,a*(1+b/100),4*a-b-c-d,100*b/a,c*(b-a)/(a+b),a/(1-b/100),100*b/a,(a+b+c)/3][index]
    const choices=await options()
    const choice=choices.find(v=>correct ? Math.abs(numeric(v)-answer)<1e-8 : Math.abs(numeric(v)-answer)>1e-8)
    assert.ok(choice,'Expected option for '+(await stem()))
    await page.locator('.answer-area input[type=radio]').filter({hasNot:page.locator('span')}).evaluateAll((rs,choice)=>{
      const radio=rs.find(r=>r.value===choice)
      if(!radio)throw Error('Choice unavailable')
      radio.click()
    },choice)
    await click('Check answer')
  }
  const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('atelier_progress_apt-learner')))
  const draft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('atelier:draft:v1:apt-learner:apt-01')))
  await page.goto(origin)
  await pick('Interview Aptitude');await click('Continue')
  await page.locator('input[name=experience]').first().check();await click('Continue')
  await pick('15 min');await click('Continue')
  await page.getByLabel('Display name').fill('Aptitude Learner')
  await click('Preview first quest');await click('8');await click('Start first quest')
  await visible('Ledger of Ratios')
  const original=await stem()
  assert.notEqual(original,'An item is marked at INR 800 and is discounted by 15%. What is its selling price?')
  const baseline=await progress();const before=baseline.xp
  const second=await browser.newPage({viewport:{width:390,height:844}})
  second.setDefaultTimeout(12000)
  await second.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return fakeScore.handle(route,'apt-learner-b')
    if(url.pathname==='/src/contexts/AuthContext.tsx')return route.fulfill({contentType:'application/javascript',body:"const user={id:'apt-learner-b',email:'fixture-b@example.com'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false})"})
    return route.continue()
  })
  await second.addInitScript(progress=>localStorage.setItem('atelier_progress_apt-learner-b',JSON.stringify(progress)),baseline)
  await second.goto(origin)
  await second.getByRole('button',{name:'Start quest',exact:true}).first().click()
  assert.notEqual(await second.locator('#answer-prompt').innerText(),original)
  await second.close()
  await page.getByRole('button',{name:'Question 2',exact:true}).click()
  const secondStem=await stem()
  await page.getByRole('button',{name:'Question 1',exact:true}).click()
  assert.equal(await stem(),original)
  await page.getByText('Show method hints',{exact:false}).click()
  await click('Reveal formula & shortcut')
  await visible('2 · Formula & shortcut')
  await click('Reveal worked example')
  await visible('3 · Worked example (different numbers)')
  await choose(false,0)
  await visible('Incorrect · Try again')
  assert.equal((await progress()).xp,before)
  assert.equal(await stem(),original)
  const savedWrong=await draft()
  assert.ok(savedWrong.variants['apt-01-o1']?.index)
  assert.equal(savedWrong.checked['apt-01-o1'],true)
  await page.reload()
  await click('Continue quest')
  assert.equal(await stem(),original)
  await visible('Incorrect · Try again')
  await click('Try a new variation')
  assert.notEqual(await stem(),original)
  const retryStem=await stem()
  await page.getByRole('button',{name:'Question 2',exact:true}).click()
  assert.equal(await stem(),secondStem)
  await page.getByRole('button',{name:'Question 1',exact:true}).click()
  assert.equal(await stem(),retryStem)
  assert.equal((await draft()).checked['apt-01-o1'],undefined)
  assert.notEqual((await draft()).variants['apt-01-o1'].index,savedWrong.variants['apt-01-o1'].index)
  await page.reload();await click('Continue quest')
  assert.equal(await stem(),retryStem)
  for(let i=0;i<10;i++){
    await choose(true,i)
    await visible('Correct')
    if(i<9)await click('Next question')
  }
  await visible('10 of 10 correct')
  await click('Submit all answers')
  await page.getByRole('button',{name:/Complete quest/}).waitFor()
  assert.equal((await progress()).submissions['apt-01'].validationResult.overallVerdict,'pass')
  assert.ok((await progress()).submissions['apt-01'].validationResult.objectiveResults.every(r=>r.answerVariant?.index))
  await page.reload();await click('Finish quest')
  assert.equal(await stem(),retryStem)
  await page.getByRole('button',{name:/Complete quest/}).click()
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('atelier_progress_apt-learner')).completedQuests.includes('apt-01'))
  assert.ok((await progress()).xp>=before+40)
  const xp=(await progress()).xp
  await page.reload()
  assert.equal((await progress()).xp,xp)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
  assert.deepEqual(errors,[])
  console.log('PASS real aptitude learner flow: layered hints, red feedback, retry variant, reload restore, all answers, completion and mobile width')
}finally{
  await browser?.close();await server.close()
}
