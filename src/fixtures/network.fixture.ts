/**
 * WHAT THIS FILE IS
 * Network-level setup applied to every UI test automatically: blocks ad and
 * tracking requests (the main cause of flaky tests on this site), closes the
 * cookie consent dialog if it appears, and notes server errors so the report
 * can say when a failure was caused by a site outage.
 */
import { test as base } from '@playwright/test';
import { env } from '../config/env';
import { BLOCKED_HOSTS_PATTERN } from '../utils/blockList';

/**
 * Makes the public site deterministic and its failures explainable:
 * 1. Every request to an ad/tracking host is aborted at the browser-context
 *    level, before any page in the context is created. No ads means no
 *    vignette overlays, no layout shift and a faster, stable load.
 * 2. If the Google consent dialog still appears (for example, if its host
 *    changes), a locator handler dismisses it whenever it would block an action.
 * 3. Server errors from the site (503 "queue full", Cloudflare 520, ...) are
 *    recorded, for page loads and for background requests such as
 *    /add_to_cart. When a test fails after one, the report carries an
 *    "infrastructure" annotation, so an outage is never mistaken for a product bug.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(BLOCKED_HOSTS_PATTERN, (route) => route.abort('blockedbyclient'));
    await use(context);
  },

  page: async ({ page }, use, testInfo) => {
    const consentDialog = page.locator('.fc-consent-root');
    await page.addLocatorHandler(consentDialog, async () => {
      await consentDialog
        .getByRole('button', { name: /consent|accept/i })
        .first()
        .click();
    });

    const serverErrors: string[] = [];
    const siteHost = new URL(env.BASE_URL).host;
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (response.status() >= 500 && url.host === siteHost) {
        serverErrors.push(`HTTP ${response.status()} on ${url.pathname}`);
      }
    });

    await use(page);

    if (serverErrors.length > 0 && testInfo.status !== testInfo.expectedStatus) {
      testInfo.annotations.push({
        type: 'infrastructure',
        description: `The site returned server errors during this test (${serverErrors.join(', ')}). The failure is most likely an outage of the system under test, not a defect.`,
      });
    }
  },
});
