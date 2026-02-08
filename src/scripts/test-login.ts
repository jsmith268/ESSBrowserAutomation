/**
 * Test script: Login to ESS
 *
 * Run with:  npm run test:login
 *
 * Opens a visible browser, attempts to log in, and reports success/failure.
 * Update your .env file with real credentials before running.
 */

import { testESSLogin, closeBrowser } from '../services/ess-browser.service';

async function main() {
  console.log('=== ESS Login Test ===\n');

  const success = await testESSLogin();

  console.log(success ? '\nLogin PASSED' : '\nLogin FAILED');

  await closeBrowser();
  process.exit(success ? 0 : 1);
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
