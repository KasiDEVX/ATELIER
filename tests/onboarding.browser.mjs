// Run with node tests/onboarding.browser.mjs after installing Playwright Chromium.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {useFakeScoreEnvironment,makeFakeScoreService} from './protected-score-mock.mjs'
useFakeScoreEnvironment()
const fakeScore=makeFakeScoreService()

const server = await createServer({server: {host: '127.0.0.1', port: 0, hmr: false}, logLevel: 'error'})
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({channel:'chromium'})
  const page = await browser.newPage({viewport: {width: 1360, height: 850}, timezoneId:'Asia/Kolkata'})
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  // Isolate the local learner completely from authentication and cloud services.
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return fakeScore.handle(route,'sample')
    if (url.pathname === '/src/contexts/AuthContext.tsx') {
      return route.fulfill({contentType:'application/javascript', body:
        "const user={id:'sample',email:'sample@example.com'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false})"})
    }
    return route.continue()
  })
  await page.clock.install({time:new Date('2026-12-17T20:00:00Z')})
  const click = name => page.getByRole('button', {name,exact:true}).filter({visible:true}).first().click()
  const pick = label => page.getByText(label, {exact:true}).first().click()
  const visible = text => page.getByText(text,{exact:true}).filter({visible:true}).first().waitFor()
  await page.goto(origin)
  await pick('C Programming')
  await click('Continue')
  await pick('I’m new to this')
  await click('Continue')
  await pick('15 min')
  await click('Continue')
  await page.getByLabel('Display name').fill('Grace')
  await click('Preview first quest')
  await click('2.5')
  await page.getByText(/Try again/).waitFor()
  await click('2')
  await page.getByText(/You got it/).waitFor()
  await click('Start first quest')
  await visible('First Forge')
  await click('Go to answer')
  await page.locator('textarea').fill('2 1')
  await page.clock.runFor(61000)
  await click('Check answer')
  await page.getByRole('button',{name:/Complete quest/i}).click()
  await visible('+100 XP')
  await page.getByRole('dialog').getByText('First Steps',{exact:true}).waitFor()
  await page.getByRole('dialog').getByRole('button',{name:'Next quest'}).click()
  await click('Home')
  await page.clock.runFor(65000)
  await visible('1-day streak')
  await click('Today · 1 / 15 min')
  await click('5 min')
  await click('Save goal')
  await click('Collapse sidebar')
  await page.reload()
  await visible('Today · 1 / 5 min')
  await page.getByRole('button',{name:'Expand sidebar'}).waitFor()
  await page.getByRole('button',{name:/light mode|toggle theme/i}).click()
  await page.setViewportSize({width:375,height:812})
  await click('Learning paths')
  await page.getByLabel('Switch path').selectOption('cpp')
  await click('Current quest')
  await visible('Stream Initiate')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),375)
  // A returning C learner has completed the original five quests.
  fakeScore.seed('sample',450,['c-01','c-02','c-03','c-04','c-05'],['ach-prog-001','ach-prog-002','ach-c-001'])
  await page.evaluate(() => {
    const key = 'atelier_progress_sample'
    const saved = JSON.parse(localStorage.getItem(key))
    saved.chosenPath = 'c'
    saved.completedQuests = ['c-01','c-02','c-03','c-04','c-05']
    saved.stats.questsCompleted = 5
    localStorage.setItem(key, JSON.stringify(saved))
  })
  await page.reload()
  await click('Start quest')
  await visible('The Print Studio')
  for (const output of ['7','15','3 3']) {
    await page.locator('textarea').fill(output)
    await click('Check answer')
    if (output !== '3 3') await click('Next question')
  }
  await click('Submit all answers')
  await page.getByRole('button',{name:/Complete quest/i}).click()
  await visible('C mastered!')
  await page.getByRole('dialog').getByText('Chapter badge earned',{exact:true}).waitFor()
  await click('Review my work')
  await click('Practice again · No XP')
  await page.locator('textarea').fill('7')
  await click('Check answer')
  await visible('Correct')
  await click('Show saved answers')
  await page.reload()
  await visible('Explore learning paths')
  assert.equal(await page.getByRole('dialog').count(),0)
  assert.deepEqual(errors, [])
  console.log('PASS onboarding, goal tracking, completion, sidebar persistence and mobile path switch')
} finally {
  await browser?.close()
  await server.close()
}
