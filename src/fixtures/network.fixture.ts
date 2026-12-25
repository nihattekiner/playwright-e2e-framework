/**
 * WHAT THIS FILE IS
 * Network-level setup applied to every UI test automatically: blocks ad and
 * tracking requests (the main cause of flaky tests on this site), replaces the
 * product pictures with a placeholder, closes the cookie consent dialog if it
 * appears, and notes requests the site did not serve so the report can say
 * when a failure was caused by an outage.
 */
import { test as base } from '@playwright/test';
import { env } from '../config/env';
import {
  BLOCKED_HOSTS_PATTERN,
  PICTURE_PLACEHOLDER,
  PRODUCT_PICTURE_PATTERN,
} from '../utils/blockList';

/**
 * Makes the public site deterministic and its failures explainable:
 * 1. Every request to an ad/tracking host is aborted at the browser-context
 *    level, before any page in the context is created. No ads means no
 *    vignette overlays, no layout shift and a faster, stable load.
 * 2. Product pictures are answered locally with a placeholder. The shop's
 *    application server produces each picture, and one product list asks for 34
 *    of them, so most of the load the suite put on the site was pictures that
 *    no test looks at. PRODUCT_IMAGES=true loads the real ones.
 * 3. If the Google consent dialog still appears (for example, if its host
 *    changes), a locator handler dismisses it whenever it would block an action.
 * 4. Requests the site did not serve (503 "queue full", Cloudflare 520, or a
 *    403 from its bot protection) are recorded, for page loads and for
 *    background requests such as /add_to_cart. When a test fails after one, the
 *    report carries an "infrastructure" annotation, so an outage is never
 *    mistaken for a product bug.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(BLOCKED_HOSTS_PATTERN, (route) => route.abort('blockedbyclient'));
    if (!env.PRODUCT_IMAGES) {
      await context.route(PRODUCT_PICTURE_PATTERN, (route) =>
        route.fulfill({ contentType: 'image/svg+xml', body: PICTURE_PLACEHOLDER }),
      );
    }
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

    const notServed: string[] = [];
    const siteHost = new URL(env.BASE_URL).host;
    page.on('response', (response) => {
      const url = new URL(response.url());
      const status = response.status();
      if (url.host === siteHost && (status >= 500 || status === 403)) {
        notServed.push(`HTTP ${status} on ${url.pathname}`);
      }
    });

    await use(page);

    if (notServed.length > 0 && testInfo.status !== testInfo.expectedStatus) {
      testInfo.annotations.push({
        type: 'infrastructure',
        description: `The site did not serve every request of this test (${notServed.join(', ')}). The failure is most likely an outage of the system under test, not a defect.`,
      });
    }
  },
});
