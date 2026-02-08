/**
 * ESS Browser Automation Service
 *
 * Uses Playwright to automate ESS (Easy Storage Solutions) storage software.
 * Logs into ESS and creates new customers automatically.
 *
 * CUSTOMIZATION REQUIRED:
 * Update the selector constants below to match YOUR ESS software's HTML.
 * See the comments on each constant for how to find the right selectors.
 */

import { chromium, Browser, Page } from 'playwright';
import { ESSCustomerData } from '../types/customer.types';
import { config } from '../config/env.config';
import logger from '../utils/logger';

// ============================================================================
// CUSTOMIZATION SECTION - UPDATE THESE SELECTORS FOR YOUR ESS SOFTWARE
// ============================================================================

// Login page selectors
const LOGIN_USERNAME_SELECTOR = 'input[name="username"]';   // UPDATE THIS
const LOGIN_PASSWORD_SELECTOR = 'input[name="password"]';   // UPDATE THIS
const LOGIN_BUTTON_SELECTOR = 'button[type="submit"]';      // UPDATE THIS

// New customer form selectors
const CUSTOMER_NAME_SELECTOR = 'input[name="customer_name"]';  // UPDATE THIS
const CUSTOMER_EMAIL_SELECTOR = 'input[name="email"]';         // UPDATE THIS
const CUSTOMER_PHONE_SELECTOR = 'input[name="phone"]';         // UPDATE THIS
const SUBMIT_BUTTON_SELECTOR = 'button[type="submit"]';        // UPDATE THIS

// Success detection
const SUCCESS_INDICATOR_SELECTOR = 'text=Customer created successfully'; // UPDATE THIS
const CUSTOMER_ID_SELECTOR = ''; // UPDATE IF NEEDED

// Timing
const PAGE_LOAD_TIMEOUT = 30000; // 30 seconds
const ACTION_DELAY = 500;        // 0.5 seconds between actions

// ============================================================================
// END OF CUSTOMIZATION SECTION
// ============================================================================

let browser: Browser | null = null;

/**
 * Initialize the browser.
 * headless=false so you can see the browser window pop up.
 */
async function initBrowser(): Promise<Browser> {
  if (browser) return browser;

  logger.info('Launching browser (visible window)...');
  browser = await chromium.launch({
    headless: false,  // <<< VISIBLE BROWSER WINDOW
    slowMo: 150,      // Slow down every action by 150ms so you can watch
  });
  logger.info('Browser launched');
  return browser;
}

/** Close the browser and free resources. */
export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
    logger.info('Browser closed');
  }
}

/**
 * Log into ESS.
 * Navigates to the login page, fills credentials, and clicks Login.
 */
async function loginToESS(page: Page): Promise<boolean> {
  try {
    logger.info(`Navigating to login page: ${config.essLoginUrl}`);
    await page.goto(config.essLoginUrl, {
      waitUntil: 'networkidle',
      timeout: PAGE_LOAD_TIMEOUT,
    });

    logger.info('Filling in credentials...');
    await page.waitForSelector(LOGIN_USERNAME_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.fill(LOGIN_USERNAME_SELECTOR, config.essUsername);
    await page.waitForTimeout(ACTION_DELAY);

    await page.waitForSelector(LOGIN_PASSWORD_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.fill(LOGIN_PASSWORD_SELECTOR, config.essPassword);
    await page.waitForTimeout(ACTION_DELAY);

    logger.info('Clicking login button...');
    await page.waitForSelector(LOGIN_BUTTON_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.click(LOGIN_BUTTON_SELECTOR);

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const currentUrl = page.url();
    if (currentUrl.includes('login')) {
      logger.error('Login may have failed — still on the login page');
      await page.screenshot({ path: 'screenshots/login-failed.png' });
      return false;
    }

    logger.info('Login successful');
    return true;
  } catch (error: any) {
    logger.error(`Error during login: ${error.message}`);
    try {
      await page.screenshot({ path: 'screenshots/login-error.png' });
    } catch (_) {}
    return false;
  }
}

/**
 * Try to extract the customer ID from the page after creation.
 * Checks URL, a specific element, and page text.
 */
async function extractCustomerId(page: Page): Promise<string | null> {
  try {
    // Method 1: from URL  e.g. /customers/12345
    const url = page.url();
    const urlMatch = url.match(/\/(\d+)(?:\/|$)/);
    if (urlMatch?.[1]) {
      logger.info(`Customer ID from URL: ${urlMatch[1]}`);
      return urlMatch[1];
    }

    // Method 2: from a specific element
    if (CUSTOMER_ID_SELECTOR) {
      try {
        await page.waitForSelector(CUSTOMER_ID_SELECTOR, { timeout: 5000 });
        const idText = await page.textContent(CUSTOMER_ID_SELECTOR);
        const idMatch = idText?.match(/\d+/);
        if (idMatch) {
          logger.info(`Customer ID from element: ${idMatch[0]}`);
          return idMatch[0];
        }
      } catch (_) {}
    }

    // Method 3: from page text
    const pageText = await page.textContent('body');
    if (pageText) {
      for (const pattern of [/Customer ID[:\s]+(\d+)/i, /ID[:\s]+(\d+)/i]) {
        const match = pageText.match(pattern);
        if (match?.[1]) {
          logger.info(`Customer ID from page text: ${match[1]}`);
          return match[1];
        }
      }
    }

    logger.warn('Could not extract customer ID');
    return null;
  } catch (error: any) {
    logger.error(`Error extracting customer ID: ${error.message}`);
    return null;
  }
}

/**
 * Create a new customer in ESS.
 *
 * Opens the browser, logs in, navigates to the new-customer page,
 * fills the form, submits, and extracts the customer ID.
 */
export async function createCustomerInESS(
  customerData: ESSCustomerData
): Promise<string | null> {
  let page: Page | null = null;

  try {
    logger.info(`Creating customer: ${customerData.name}`);

    const browserInstance = await initBrowser();
    page = await browserInstance.newPage();

    // Step 1 — Login
    const loggedIn = await loginToESS(page);
    if (!loggedIn) return null;

    // Step 2 — Navigate to new customer page
    logger.info(`Navigating to: ${config.essNewCustomerUrl}`);
    await page.goto(config.essNewCustomerUrl, {
      waitUntil: 'networkidle',
      timeout: PAGE_LOAD_TIMEOUT,
    });
    await page.waitForTimeout(2000);

    // Step 3 — Fill the form
    logger.info('Filling customer form...');
    await page.waitForSelector(CUSTOMER_NAME_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.fill(CUSTOMER_NAME_SELECTOR, customerData.name);
    await page.waitForTimeout(ACTION_DELAY);

    await page.waitForSelector(CUSTOMER_EMAIL_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.fill(CUSTOMER_EMAIL_SELECTOR, customerData.email);
    await page.waitForTimeout(ACTION_DELAY);

    await page.waitForSelector(CUSTOMER_PHONE_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.fill(CUSTOMER_PHONE_SELECTOR, customerData.phone);
    await page.waitForTimeout(ACTION_DELAY);

    // Step 4 — Submit
    logger.info('Submitting form...');
    await page.waitForSelector(SUBMIT_BUTTON_SELECTOR, { timeout: PAGE_LOAD_TIMEOUT });
    await page.click(SUBMIT_BUTTON_SELECTOR);

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    // Step 5 — Check for success
    try {
      if (SUCCESS_INDICATOR_SELECTOR.startsWith('text=')) {
        const textToFind = SUCCESS_INDICATOR_SELECTOR.replace('text=', '');
        await page.waitForSelector(`text=${textToFind}`, { timeout: 10000 });
      } else {
        await page.waitForSelector(SUCCESS_INDICATOR_SELECTOR, { timeout: 10000 });
      }
      logger.info('Success indicator found!');
    } catch (_) {
      logger.warn('Success indicator not found — continuing anyway');
    }

    // Step 6 — Extract customer ID
    const customerId = await extractCustomerId(page);
    if (customerId) {
      logger.info(`Customer created with ID: ${customerId}`);
    } else {
      logger.warn('Customer may have been created but ID could not be extracted');
      await page.screenshot({ path: 'screenshots/customer-created-no-id.png' });
    }
    return customerId;
  } catch (error: any) {
    logger.error(`Error creating customer: ${error.message}`);
    if (page) {
      try {
        await page.screenshot({ path: 'screenshots/customer-creation-error.png' });
      } catch (_) {}
    }
    return null;
  } finally {
    if (page) await page.close();
  }
}

/**
 * Test ESS login only (useful for verifying credentials and selectors).
 * Browser stays open for 5 seconds so you can inspect the result.
 */
export async function testESSLogin(): Promise<boolean> {
  let page: Page | null = null;

  try {
    logger.info('Testing ESS login...');
    const browserInstance = await initBrowser();
    page = await browserInstance.newPage();

    const success = await loginToESS(page);

    if (success) {
      logger.info('Login test PASSED — keeping browser open for 5 seconds');
      await page.waitForTimeout(5000);
    } else {
      logger.error('Login test FAILED');
    }
    return success;
  } catch (error: any) {
    logger.error(`Login test error: ${error.message}`);
    return false;
  } finally {
    if (page) await page.close();
  }
}
