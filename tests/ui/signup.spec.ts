/**
 * WHAT THIS FILE TESTS
 * Creating an account. Signup happens in two steps:
 *   1. /login, "New User Signup!": name + email.
 *   2. /signup, "Enter Account Information": password, address, phone...
 *
 * Covered: a full registration, registration with only the mandatory fields,
 * every way the first step can be filled wrongly, the pre-filled second step,
 * required-field rules, and the site's missing password policy (BUG-003).
 *
 * Every account a test creates is registered with cleanupAccount and deleted
 * through the API afterwards, even when the test fails.
 */
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';
import { buildUser } from '../../src/utils/userFactory';

test.describe('Signup step 1: name and email', () => {
  test(
    '[SIGNUP-01] new user can register with all fields filled',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, signupPage, cleanupAccount }) => {
      const user = buildUser();
      cleanupAccount(user);

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);
      await expect(signupPage.page).toHaveURL(/\/signup/);

      await signupPage.createAccount(user);
      await expect(signupPage.accountCreated).toBeVisible();

      await signupPage.continueButton.click();
      await expect(signupPage.header.loggedInAs).toContainText(user.name);
    },
  );

  test(
    '[SIGNUP-02] already registered email shows an error',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage, apiUser }) => {
      await loginPage.goto();
      await loginPage.startSignup(apiUser.name, apiUser.email);

      await expect(loginPage.signupError).toBeVisible();
    },
  );

  test(
    '[SIGNUP-03] empty name: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.startSignup('', `pw.${Date.now()}@example.com`);

      await expect.poll(() => validityFlag(loginPage.signupName, 'valueMissing')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
    },
  );

  test(
    '[SIGNUP-04] empty email: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.startSignup('Test User', '');

      await expect.poll(() => validityFlag(loginPage.signupEmail, 'valueMissing')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
    },
  );

  test(
    '[SIGNUP-05] email without an at sign is rejected as an invalid email',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.startSignup('Test User', 'not-an-email');

      await expect.poll(() => validityFlag(loginPage.signupEmail, 'typeMismatch')).toBe(true);
      await expect(loginPage.page).toHaveURL(/\/login$/);
    },
  );
});

test.describe('Signup step 2: account information', () => {
  test(
    '[SIGNUP-06] step 2 is pre-filled with the name and a locked email',
    { tag: '@regression' },
    async ({ loginPage, signupPage }) => {
      const user = buildUser();

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);

      await expect(signupPage.name).toHaveValue(user.name);
      await expect(signupPage.email).toHaveValue(user.email);
      await expect(signupPage.email).toBeDisabled();
    },
  );

  test(
    '[SIGNUP-07] every mandatory field is marked as required',
    { tag: '@regression' },
    async ({ loginPage, signupPage }) => {
      const user = buildUser();

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);

      for (const field of signupPage.mandatoryFields()) {
        await expect(field).toHaveAttribute('required');
      }
      // Optional fields stay optional.
      await expect(signupPage.company).not.toHaveAttribute('required');
      await expect(signupPage.address2).not.toHaveAttribute('required');
    },
  );

  test(
    '[SIGNUP-08] empty password: the browser blocks account creation',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage, signupPage }) => {
      // No cleanup needed: the browser never submits the form, so no account exists.
      const user = buildUser({ password: '' });

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);
      await signupPage.fillMandatoryOnly(user);
      await signupPage.createAccountButton.click();

      await expect.poll(() => validityFlag(signupPage.password, 'valueMissing')).toBe(true);
      await expect(signupPage.page).toHaveURL(/\/signup$/);
      await expect(signupPage.accountCreated).toBeHidden();
    },
  );

  test(
    '[SIGNUP-09] account can be created with only the mandatory fields',
    { tag: ['@regression', '@edge'] },
    async ({ loginPage, signupPage, cleanupAccount }) => {
      const user = buildUser();
      cleanupAccount(user);

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);
      // No title, birth date, company, second address line or newsletter choice.
      await signupPage.fillMandatoryOnly(user);
      await signupPage.createAccountButton.click();

      await expect(signupPage.accountCreated).toBeVisible();
    },
  );

  test(
    '[SIGNUP-10] a one-character password is accepted (no password policy)',
    {
      tag: ['@regression', '@edge', '@security'],
      annotation: {
        type: 'issue',
        description: 'BUG-003: signup accepts any password, even one character long.',
      },
    },
    async ({ loginPage, signupPage, cleanupAccount }) => {
      const user = buildUser({ password: 'a' });
      cleanupAccount(user);

      await loginPage.goto();
      await loginPage.startSignup(user.name, user.email);
      await signupPage.fillMandatoryOnly(user);
      await signupPage.createAccountButton.click();

      // Documents current behaviour. If the site adds a password policy, this
      // test fails and BUG-003 can be closed.
      await expect(signupPage.accountCreated).toBeVisible();
    },
  );
});
