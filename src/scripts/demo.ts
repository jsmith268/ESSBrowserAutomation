/**
 * Demo script — works RIGHT NOW without any ESS credentials.
 *
 * Run with:  npm run demo
 *
 * This opens a visible Chromium window and does a simple automation against
 * a public website (Wikipedia) so you can verify Playwright is installed
 * correctly and see the browser pop up.
 *
 * Once you see this working, update .env with your real ESS details and
 * switch to:  npm run test:login
 */

import { chromium } from 'playwright';

async function main() {
  console.log('=== Playwright Demo — Visible Browser ===\n');

  // Launch a VISIBLE browser
  const browser = await chromium.launch({
    headless: false,
    slowMo: 200, // slow down so you can watch
  });

  const page = await browser.newPage();

  // Step 1: Navigate
  console.log('1. Navigating to example.com...');
  await page.goto('https://example.com');
  await page.waitForTimeout(2000);

  // Step 2: Read the page title
  const title = await page.title();
  console.log(`2. Page title: "${title}"`);

  // Step 3: Navigate to Wikipedia
  console.log('3. Navigating to Wikipedia...');
  await page.goto('https://en.wikipedia.org');
  await page.waitForTimeout(2000);

  // Step 4: Type into the search box
  console.log('4. Typing "Playwright automation" into search...');
  await page.fill('input[name="search"]', 'Playwright automation');
  await page.waitForTimeout(1000);

  // Step 5: Submit search
  console.log('5. Submitting search...');
  await page.keyboard.press('Enter');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Step 6: Take a screenshot
  await page.screenshot({ path: 'screenshots/demo.png' });
  console.log('6. Screenshot saved to screenshots/demo.png');

  // Step 7: Pause so you can look at the browser
  console.log('\n--- Browser will close in 5 seconds ---');
  await page.waitForTimeout(5000);

  await browser.close();
  console.log('\nDemo complete!');
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
