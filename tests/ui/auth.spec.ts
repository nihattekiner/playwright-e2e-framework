/**
 * WHAT THIS FILE TESTS
 * Logging in and out on /login ("Login to your account" form).
 *
 * Happy paths prove a registered user can log in, stay logged in and log out.
 * Negative and edge cases prove the form rejects every kind of bad input:
 * empty fields, malformed email, wrong or too-short password, wrong letter
 * case and an SQL-injection-style password.
 *
 * Users are created through the API before each test (apiUser fixture) and
 * deleted afterwards, so the tests never depend on each other.
 */
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';

test.describe('Login', () => {
  test(
    '[LOGIN-01] registered user can log in with valid credentials',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login(apiUser);

      await expect(loginPage.header.loggedInAs).toContainText(apiUser.name);
      await expect(loginPage.header.logoutLink).toBeVisible();
    },
  );

  test(
    '[LOGIN-02] wrong password shows an error',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login({ email: apiUser.email, password: 'Wrong-Password-1' });

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    '[LOGIN-03] unregistered email shows an error',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login({
        email: `nobody.${Date.now()}@example.com`,
        password: 'Any-Password-1',
      });

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    '[LOGIN-04] both fields empty: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.loginButton.click();

      // Native validation: no request is sent, so the observable result is the
      // field's ValidityState, not a message from the server.
      await expect.poll(() => validityFlag(loginPage.loginEmail, 'valueMissing')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
      await expect(loginPage.loginError).toBeHidden();
    },
  );

  test(
    '[LOGIN-05] empty email with a password: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.loginPassword.fill('Some-Password-1');
      await loginPage.loginButton.click();

      await expect.poll(() => validityFlag(loginPage.loginEmail, 'valueMissing')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
    },
  );

  test(
    '[LOGIN-06] email with an empty password: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.loginEmail.fill(apiUser.email);
      await loginPage.loginButton.click();

      await expect.poll(() => validityFlag(loginPage.loginPassword, 'valueMissing')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    '[LOGIN-07] email without an at sign is rejected as an invalid email',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login({ email: 'not-an-email', password: 'Some-Password-1' });

      await expect.poll(() => validityFlag(loginPage.loginEmail, 'typeMismatch')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
    },
  );

  test(
    '[LOGIN-08] one-character password is rejected',
    { tag: ['@regression', '@negative', '@edge'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login({ email: apiUser.email, password: 'a' });

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    '[LOGIN-09] password is case-sensitive',
    { tag: ['@regression', '@negative', '@edge'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login({ email: apiUser.email, password: apiUser.password.toUpperCase() });

      await expect(loginPage.loginError).toBeVisible();
    },
  );

  test(
    '[LOGIN-10] spaces around the email are ignored',
    { tag: ['@regression', '@edge'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      // Browsers strip leading/trailing whitespace from type="email" inputs.
      await loginPage.login({ email: `  ${apiUser.email}  `, password: apiUser.password });

      await expect(loginPage.header.loggedInAs).toContainText(apiUser.name);
    },
  );

  test(
    '[LOGIN-11] SQL-injection-style password does not log in',
    { tag: ['@regression', '@negative', '@edge', '@security'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login({ email: apiUser.email, password: "' OR '1'='1' --" });

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    '[LOGIN-12] session survives a page reload',
    { tag: ['@regression', '@edge'] },
    async ({ loginPage, loggedInUser }) => {
      await loginPage.page.reload();

      await expect(loginPage.header.loggedInAs).toContainText(loggedInUser.name);
    },
  );

  test(
    '[LOGIN-13] the registered email in upper case does not log in',
    {
      tag: ['@regression', '@edge'],
      annotation: { type: 'issue', description: 'BUG-005: email lookup is case-sensitive.' },
    },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.login({ email: apiUser.email.toUpperCase(), password: apiUser.password });

      // Documents current behaviour; most sites treat both spellings as the same address.
      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );
});

test.describe('Logout', () => {
  test(
    '[LOGOUT-01] logged-in user can log out',
    { tag: '@regression' },
    async ({ loginPage, loggedInUser }) => {
      await loginPage.header.logout();

      await expect(loginPage.page).toHaveURL(/\/login$/);
      await expect(loginPage.loginEmail).toBeVisible();
      await expect(loginPage.header.loggedInAs).toBeHidden();
      await expect(loginPage.header.signupLoginLink).toBeVisible();
      await expect(loginPage.header.root).not.toContainText(loggedInUser.name);
    },
  );
});
