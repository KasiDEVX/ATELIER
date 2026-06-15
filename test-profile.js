import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('PAGE ERROR:', msg.text());
    }
  });
  page.on('pageerror', err => {
    console.log('PAGE EXCEPTION:', err.message);
  });

  console.log('Navigating...');
  await page.goto('http://localhost:5174/profile');
  
  console.log('Waiting for button...');
  await page.waitForSelector('text=View Complete Archive', { timeout: 5000 }).catch(() => console.log('Button not found'));
  
  console.log('Clicking button...');
  await page.click('text=View Complete Archive').catch(e => console.log('Click error:', e.message));
  
  await page.waitForTimeout(1000);
  
  const vaultVisible = await page.isVisible('text=The Archive').catch(() => false);
  console.log('Vault Visible?', vaultVisible);

  await browser.close();
})();
