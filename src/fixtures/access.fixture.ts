/**
 * WHAT THIS FILE IS
 * Skips every test when the site does not let this computer in. The check
 * itself runs once per run, in src/config/global-setup.ts; this fixture only
 * reads its result.
 */
import { test as base } from '@playwright/test';
import { SITE_BLOCKED_VARIABLE } from '../utils/siteAccess';

/**
 * Automatic fixture, so it runs before every other one: on a refused machine no
 * account is created and no page is opened. "Skipped" is the honest result: a
 * failure would claim that the shop is broken, a pass that it was checked.
 */
export const test = base.extend<{ siteAccess: void }>({
  siteAccess: [
    async ({ baseURL }, use, testInfo) => {
      const reason = process.env[SITE_BLOCKED_VARIABLE] ?? '';
      testInfo.skip(reason !== '', `${baseURL} does not let this machine in (${reason}).`);
      await use();
    },
    { auto: true },
  ],
});
