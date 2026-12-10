/**
 * WHAT THIS FILE TESTS
 * Deleting an account from the UI ("Delete Account" in the header), and
 * proving through the API that the account is really gone.
 */
import { expectApiMessage } from '../../src/api/assertions';
import { ApiMessage, ResponseCode } from '../../src/api/endpoints';
import { expect, test } from '../../src/fixtures';

test.describe('Account', () => {
  test(
    '[ACCOUNT-01] logged-in user can delete their account',
    { tag: '@regression' },
    async ({ api, loggedInUser, homePage, deleteAccountPage }) => {
      await homePage.header.deleteAccountLink.click();

      await expect(deleteAccountPage.accountDeleted).toBeVisible();
      await deleteAccountPage.continueButton.click();
      await expect(homePage.header.signupLoginLink).toBeVisible();
      await expect(homePage.header.loggedInAs).toBeHidden();

      // Cross-layer check: the backend no longer knows these credentials.
      const result = await api.verifyLogin({
        email: loggedInUser.email,
        password: loggedInUser.password,
      });
      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
    },
  );
});
