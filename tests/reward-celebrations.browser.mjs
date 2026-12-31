// Synthetic authenticated learner: no production auth or database requests.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import {useFakeScoreEnvironment,makeFakeScoreService} from './protected-score-mock.mjs'
useFakeScoreEnvironment()
const fakeScore=makeFakeScoreService()

const server = await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({channel:'chromium'})
  const page = await browser.newPage({viewport:{width:375,height:812},timezoneId:'Asia/Kolkata',reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return fakeScore.handle(route,'reward-fixture')
    if (url.pathname === '/src/contexts/AuthContext.tsx') return route.fulfill({
      contentType:'application/javascript',
      body:"const user={id:'reward-fixture',email:'fixture@example.com'};export const AuthProvider=({children})=>children,useAuth=()=>({user,session:{user,access_token:'synthetic-token'},loading:false,recoveryMode:false})"
    })
    return route.continue()
  })
  await page.clock.install({time:new Date('2026-12-17T20:00:00Z')})
  await page.addInitScript(() => {
    const key = 'atelier_progress_reward-fixture'
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({
      version:4,updatedAt:new Date().toISOString(),profileCompleted:true,
      displayName:'Reward fixture',chosenPath:'c',level:4,xp:990,activeQuest:'c-01',
      completedQuests:[],completedBossQuests:[],unlockedAchievements:[],submissions:{},
      dailyMissions:{date:'2026-12-18',check:0,focus:4,finish:0},
      stats:{totalStudyMinutes:4,weeklyStudyMinutes:4}
    }))
  })
  const click = name => page.getByRole('button',{name,exact:true}).filter({visible:true}).first().click()
  const visible = text => page.getByText(text,{exact:true}).filter({visible:true}).first().waitFor()
  const modal = page.getByRole('dialog')
  fakeScore.seed('reward-fixture',990)
  await page.goto(origin)
  await click('Start quest')
  await visible('First Forge')
  assert.equal(await modal.count(),0)
  await click('Go to answer')
  await page.locator('textarea').fill('wrong')
  await click('Check answer')
  await page.getByText(/Try again|Incorrect/).first().waitFor()
  assert.equal(await modal.count(),0)
  await page.locator('textarea').fill('2 1')
  await click('Check answer')
  await page.getByRole('button',{name:/Complete quest/i}).click()
  await modal.getByRole('heading',{name:'Quest complete!'}).waitFor()
  await modal.getByText('First Steps',{exact:true}).waitFor()
  await modal.getByText('Apprentice',{exact:true}).waitFor()
  assert.ok((await modal.locator('.reward-medal').count()) >= 1)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),375)
  const box = await modal.boundingBox()
  assert.ok(box.x >= 0 && box.x + box.width <=375 && box.y >= 0 && box.y + box.height <=812)
  assert.equal(await modal.locator('.reward-medal').first().evaluate(el => getComputedStyle(el).animationName),'none')
  if (process.env.REWARD_SCREENSHOT) await page.screenshot({path:process.env.REWARD_SCREENSHOT})
  // Tracking time is still useful, but never mints another protected XP award.
  await page.clock.runFor(65000)
  await modal.getByText('First Steps',{exact:true}).waitFor()
  assert.equal(await modal.getByText('2 rewards in queue',{exact:true}).count(),0)
  await modal.getByRole('button',{name:'Review my work'}).click()
  assert.equal(await modal.count(),0)
  assert.equal(await page.locator('.reward-toast').count(),0)
  await page.reload()
  await visible('Welcome back, Reward.')
  assert.equal(await modal.count(),0)
  assert.equal(await page.locator('.reward-toast').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS mobile badge/rank reveal, reduced motion, queue, wrong answer, and reload without replay')
} finally {
  await browser?.close()
  await server.close()
}
