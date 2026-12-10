/**
 * WHAT THIS FILE IS
 * The `test` and `expect` that UI and E2E specs import. It combines all the
 * fixture files (network, API, pages) into one object and adds `loggedInUser`:
 * an API-created account that is already logged in through the UI.
 */
import { expect, mergeTests } from '@playwright/test';
import type { UserAccount } from '../data/types';
import { test as apiTest } from './api.fixture';
import { test as networkTest } from './network.fixture';
import { test as pagesTest } from './pages.fixture';

export interface UserFixtures {
  /**
   * An API-created account that is already logged in through the UI.
   * Setup and teardown go through the API (fast, reliable); only the login
   * itself uses the UI, because that is the behaviour UI specs care about.
   */
  loggedInUser: UserAccount;
}

/** The `test` object for UI and E2E specs. API specs import `api.fixture` directly. */
export const test = mergeTests(networkTest, apiTest, pagesTest).extend<UserFixtures>({
  loggedInUser: async ({ apiUser, loginPage }, use) => {
    await loginPage.goto();
    await loginPage.login(apiUser);
    await expect(loginPage.header.loggedInAs).toContainText(apiUser.name);
    await use(apiUser);
  },
});

export { expect };
