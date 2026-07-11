import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';

// Load environment variables from .env file before running any tests
dotenv.config();

export default defineConfig({
  testDir: './tests',
  /* Maximum time one test can run for */
  timeout: 30 * 1000,
  expect: {
    timeout: 5000
  },
  /* Run tests sequentially by default to avoid race conditions during DB CRUD/Transactions */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel workers for DB tests to ensure sequential consistency */
  workers: 1,
  /* Reporter to use */
  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],
  use: {
    /* Collect trace when retrying the failed test. */
    trace: 'on-first-retry',
  },
});
