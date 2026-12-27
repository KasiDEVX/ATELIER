// Run with node tests/onboarding.browser.mjs after installing Playwright Chromium.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { createServer } from 'vite'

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
  await page.route('**/*',route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
  await page.goto(origin)
  await page.getByRole('heading',{name:'Welcome to Atelier'}).waitFor()
  await page.getByRole('button',{name:/New to Atelier/}).click()
  await page.setViewportSize({width:375,height:812})
  await page.getByLabel('Email',{exact:true}).fill('learner@example.com')
  await page.getByLabel('Password',{exact:true}).fill('test-password')
  await page.getByRole('button',{name:/Already have/}).click()
  assert.equal(await page.locator('input[type=password]').inputValue(),'')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375)
  console.log('PASS sign-in, registration switch and mobile layout')
} finally { await browser?.close(); await server.close() }
