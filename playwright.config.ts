/**
 * WHAT THIS FILE IS
 * The main settings file of Playwright. It says where the tests are, which
 * browsers to use (the "projects"), how long to wait, when to retry, what to
 * record on failure (trace, screenshot, video) and which reports to create.
 * Run `npx playwright test` and Playwright reads this file first.
 */
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const UI_TESTS = /tests[\\/](ui|e2e)[\\/].*\.spec\.ts$/;

/**
 * Chromium runs the full UI suite. Firefox and WebKit skip the @negative and
 * @edge cases: those check form rules and boundaries that do not depend on the
 * browser engine, so running them three times would only add time.
 */
const CROSS_BROWSER_EXCLUDE = /@negative|@edge/;

export default defineConfig({
  testDir: './tests',
  // Checks once that the site lets this machine in; if not, every test is skipped.
  globalSetup: './src/config/global-setup.ts',
  fullyParallel: true,
  forbidOnly: env.CI,
  // Retries only in CI: locally a failure should be loud, not silently retried.
  retries: env.CI ? 2 : 0,
  // The target is a free public site that answers 503 "queue full" under load.
  // Locally 2 workers; in CI 1 worker per shard (4 shards = 4 parallel tests).
  // Override with --workers if needed.
  workers: env.CI ? 1 : 2,
  timeout: 60_000,
  // Fail fast when the public site is down: in CI, stop a shard after 15 failed
  // tests or 20 minutes, so it ends with a readable report instead of being
  // killed by the job's 30-minute limit (which loses the report).
  maxFailures: env.CI ? 15 : undefined,
  globalTimeout: env.CI ? 20 * 60_000 : undefined,
  expect: { timeout: 10_000 },

  reporter: env.CI ? [['blob'], ['github'], ['list']] : [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: env.BASE_URL,
    // The site marks most form controls with data-qa="..." attributes.
    testIdAttribute: 'data-qa',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    launchOptions: { slowMo: env.SLOW_MO },
    navigationTimeout: 30_000,
  },

  projects: [
    {
      // Pure HTTP tests: no browser is launched, so they run once, not per browser.
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'chromium',
      testMatch: UI_TESTS,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testMatch: UI_TESTS,
      grepInvert: CROSS_BROWSER_EXCLUDE,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testMatch: UI_TESTS,
      grepInvert: CROSS_BROWSER_EXCLUDE,
      use: { ...devices['Desktop Safari'] },
    },
    {
      // Mobile runs the smoke subset only: enough to catch responsive breakage
      // without doubling suite time on a layout the site was not built for.
      name: 'mobile-chrome',
      testMatch: UI_TESTS,
      grep: /@smoke/,
      use: { ...devices['Pixel 7'] },
    },
  ],
});
