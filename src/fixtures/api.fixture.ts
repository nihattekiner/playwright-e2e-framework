/**
 * WHAT THIS FILE IS
 * Fixtures for API tests. A fixture is something Playwright prepares before a
 * test and cleans up after it; a test asks for it by name in its parameters.
 * - `api`: a ready-to-use ApiClient.
 * - `apiUser`: a brand-new account created through the API before the test and
 *   deleted after it.
 * - `cleanupAccount`: registers an account created during the test so it is
 *   deleted afterwards, even if the test fails.
 */
import { test as base } from '@playwright/test';
import { ApiClient } from '../api/ApiClient';
import { ResponseCode } from '../api/endpoints';
import type { Credentials, UserAccount } from '../data/types';
import { buildUser } from '../utils/userFactory';

export interface ApiFixtures {
  /** Typed client for automationexercise.com/api, bound to this test's request context. */
  api: ApiClient;
  /** A fresh account created through the API before the test and deleted after it. */
  apiUser: UserAccount;
  /** Registers credentials of an account created during the test (e.g. via the UI) for deletion. */
  cleanupAccount: (credentials: Credentials) => void;
}

/**
 * API-only fixtures. They never touch `page` or `context`, so tests built on
 * this `test` object run without launching a browser.
 */
export const test = base.extend<ApiFixtures>({
  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },

  cleanupAccount: async ({ api }, use) => {
    const pending: Credentials[] = [];
    await use((credentials) => pending.push(credentials));
    for (const credentials of pending) {
      await deleteIfExists(api, credentials);
    }
  },

  apiUser: async ({ api }, use) => {
    const user = buildUser();
    const created = await api.createAccount(user);
    if (created.responseCode !== ResponseCode.CREATED) {
      throw new Error(`apiUser setup failed: ${JSON.stringify(created.body)}`);
    }

    await use(user);

    await deleteIfExists(api, user);
  },
});

/**
 * Teardown must not fail a test that already deleted its own account
 * (e.g. the account-lifecycle test), so a 404 is accepted here.
 */
async function deleteIfExists(api: ApiClient, { email, password }: Credentials): Promise<void> {
  const result = await api.deleteAccount({ email, password });
  const accepted: (number | null)[] = [ResponseCode.OK, ResponseCode.NOT_FOUND];
  if (!accepted.includes(result.responseCode)) {
    throw new Error(`Cleanup failed for ${email}: ${JSON.stringify(result.body)}`);
  }
}

export { expect } from '@playwright/test';
