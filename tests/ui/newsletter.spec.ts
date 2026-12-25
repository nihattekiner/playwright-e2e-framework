/**
 * WHAT THIS FILE TESTS
 * The "Subscription" box in the footer of every page: a valid subscription, the
 * email rules of the field, and whether the address is really sent.
 */
import { faker } from '@faker-js/faker';
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';
import { recordSubmissions } from '../../src/utils/requestLog';

test.describe('Newsletter', () => {
  test(
    '[NEWSLETTER-01] visitor can subscribe from the footer',
    { tag: '@regression' },
    async ({ homePage }) => {
      await homePage.goto();
      await homePage.footer.subscribe(faker.internet.email({ provider: 'example.com' }));

      await expect(homePage.footer.subscribeSuccess).toBeVisible();
    },
  );

  test(
    '[NEWSLETTER-02] empty email: the browser blocks the subscription',
    { tag: ['@regression', '@negative'] },
    async ({ homePage }) => {
      await homePage.goto();
      await homePage.footer.subscribe('');

      await expect
        .poll(() => validityFlag(homePage.footer.subscriptionEmail, 'valueMissing'))
        .toBe(true);
      await expect(homePage.footer.subscribeSuccess).toBeHidden();
    },
  );

  test(
    '[NEWSLETTER-03] invalid email: the browser blocks the subscription',
    { tag: ['@regression', '@negative'] },
    async ({ homePage }) => {
      await homePage.goto();
      await homePage.footer.subscribe('not-an-email');

      await expect
        .poll(() => validityFlag(homePage.footer.subscriptionEmail, 'typeMismatch'))
        .toBe(true);
      await expect(homePage.footer.subscribeSuccess).toBeHidden();
    },
  );

  test(
    '[NEWSLETTER-04] visitor can subscribe from the cart page',
    { tag: '@regression' },
    async ({ cartPage }) => {
      await cartPage.goto();
      await cartPage.footer.subscribe(faker.internet.email({ provider: 'example.com' }));

      await expect(cartPage.footer.subscribeSuccess).toBeVisible();
    },
  );

  test(
    '[NEWSLETTER-05] the success message appears although the email is never sent',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-016: the form reports success but sends nothing to the shop.',
      },
    },
    async ({ homePage }) => {
      await homePage.goto();
      const submissions = recordSubmissions(homePage.page);

      await homePage.footer.subscribe(faker.internet.email({ provider: 'example.com' }));
      await expect(homePage.footer.subscribeSuccess).toBeVisible();
      // The message disappears after 1.5 seconds; by then a request would have started.
      await expect(homePage.footer.subscribeSuccess).toBeHidden();

      // Documents current behaviour; a working form would list one request here.
      expect(submissions).toEqual([]);
    },
  );
});
