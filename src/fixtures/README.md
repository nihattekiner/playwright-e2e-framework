# src/fixtures: test preparation and cleanup

## What this folder is for

A **fixture** is something Playwright prepares **before** a test and cleans up **after** it. A test asks for fixtures by writing their names in its parameters:

```ts
test('example', async ({ apiUser, loginPage }) => {
  // apiUser already exists here; loginPage is ready to use
});
// after the test, apiUser is deleted automatically, even if the test failed
```

This keeps tests short and makes every test independent: each one gets fresh data and leaves nothing behind.

## Which `test` to import

| Spec type        | Import from                | Why                                                           |
| ---------------- | -------------------------- | ------------------------------------------------------------- |
| UI and E2E tests | `src/fixtures` (index.ts)  | Includes everything: pages, API, ad blocking, logged-in user. |
| API tests        | `src/fixtures/api.fixture` | API fixtures only, so no browser is started.                  |

## Fixture reference

| Fixture                                                                                                                                                   | File               | What the test gets                                                                                                                                                                                | Cleanup                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `api`                                                                                                                                                     | api.fixture.ts     | A ready ApiClient.                                                                                                                                                                                | none                     |
| `apiUser`                                                                                                                                                 | api.fixture.ts     | A new random account created through the API.                                                                                                                                                     | Deleted through the API. |
| `cleanupAccount(credentials)`                                                                                                                             | api.fixture.ts     | A function: call it with an account created during the test.                                                                                                                                      | That account is deleted. |
| `homePage`, `loginPage`, `signupPage`, `productsPage`, `productDetailPage`, `cartPage`, `checkoutPage`, `paymentPage`, `contactPage`, `deleteAccountPage` | pages.fixture.ts   | The page objects.                                                                                                                                                                                 | none                     |
| `loggedInUser`                                                                                                                                            | index.ts           | An `apiUser` that is already logged in through the UI.                                                                                                                                            | Account deleted.         |
| `context` (automatic)                                                                                                                                     | network.fixture.ts | Blocks ad and tracking requests for every UI test.                                                                                                                                                | none                     |
| `page` (automatic)                                                                                                                                        | network.fixture.ts | Closes the consent dialog if it appears; notes every server error from the site (page loads and background requests) and adds an "infrastructure" note to the report when a test fails after one. | none                     |

"Automatic" means every UI test gets this behaviour without asking for it.
