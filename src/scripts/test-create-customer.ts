/**
 * Test script: Create a customer in ESS
 *
 * Run with:  npm run test:create-customer
 *
 * Opens a visible browser, logs in, and creates a test customer.
 * Update your .env file with real credentials before running.
 */

import { createCustomerInESS, closeBrowser } from '../services/ess-browser.service';

async function main() {
  console.log('=== ESS Create Customer Test ===\n');

  const customerId = await createCustomerInESS({
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '555-123-4567',
  });

  if (customerId) {
    console.log(`\nCustomer created with ID: ${customerId}`);
  } else {
    console.log('\nCustomer creation failed or ID could not be extracted');
  }

  await closeBrowser();
  process.exit(customerId ? 0 : 1);
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
