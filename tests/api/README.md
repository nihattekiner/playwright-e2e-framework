# tests/api: REST API tests

These tests send HTTP requests straight to `https://automationexercise.com/api/...` and check the JSON answers. No browser is opened, so they are fast (seconds for the whole folder).

| File                             | Endpoints                                                         | Test IDs                       |
| -------------------------------- | ----------------------------------------------------------------- | ------------------------------ |
| `products.api.spec.ts`           | productsList, brandsList                                          | API-PROD-01 … 04               |
| `search.api.spec.ts`             | searchProduct                                                     | API-SEARCH, API-SEARCH-01 … 04 |
| `verify-login.api.spec.ts`       | verifyLogin                                                       | API-LOGIN-01 … 08              |
| `account.api.spec.ts`            | createAccount, getUserDetailByEmail, updateAccount, deleteAccount | API-ACCOUNT-01 … 13            |
| `method-not-allowed.api.spec.ts` | all endpoints, with HTTP methods they do not support              | API-METHOD                     |

What every API test checks:

1. The HTTP status (200 for almost everything on this API).
2. The `responseCode` in the body (the real result).
3. The exact message, or the response shape with a zod schema.

API specs import `test` from `src/fixtures/api.fixture`, which has no browser fixtures. Details: [../TEST_CATALOG.md](../TEST_CATALOG.md#api-tests) and [../../src/api/README.md](../../src/api/README.md).

```bash
npx playwright test --project=api       # all API tests
npm run test:api                        # same, shorter
```
