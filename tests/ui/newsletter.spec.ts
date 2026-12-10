/**
 * WHAT THIS FILE TESTS
 * The "Subscription" box in the footer of every page: a valid subscription and
 * the email rules of the field.
 */
import { faker } from '@faker-js/faker';
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';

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
});
