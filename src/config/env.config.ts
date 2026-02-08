import dotenv from 'dotenv';
import path from 'path';

// Load .env file from project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Application configuration loaded from environment variables.
 *
 * Copy .env.example to .env and fill in your values before running.
 */
export const config = {
  // ESS URLs
  essLoginUrl: process.env.ESS_LOGIN_URL || 'https://your-ess-instance.com/login',
  essNewCustomerUrl: process.env.ESS_NEW_CUSTOMER_URL || 'https://your-ess-instance.com/customers/new',

  // ESS credentials
  essUsername: process.env.ESS_USERNAME || '',
  essPassword: process.env.ESS_PASSWORD || '',
};
