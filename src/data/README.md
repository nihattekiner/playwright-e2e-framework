# src/data: test data

## What this folder is for

The input data of the tests lives here, separate from the test code. To test another search term, brand or category, you change a JSON file, not the test.

Specs always import data from `src/data` (the `index.ts` file). `index.ts` checks every JSON file with a zod schema when it loads, so a mistake in a data file stops the run with a clear message.

## Files

| File                           | What it holds                                                                                 | Used by                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `search-terms.json`            | Search words for the data-driven search tests. Each entry becomes one test.                   | `tests/api/search.api.spec.ts`             |
| `catalog-filters.json`         | Categories (with the expected page heading) and brands to test. Each entry becomes one test.  | `tests/ui/products.spec.ts`                |
| `method-not-allowed.json`      | Endpoint + HTTP method pairs the API must reject, and how it rejects them (`body` or `http`). | `tests/api/method-not-allowed.api.spec.ts` |
| `payment.json`                 | The test card used for orders (a well-known test number, not a real card).                    | checkout, payment and E2E tests            |
| `upload/sample-attachment.txt` | The file uploaded by the contact form test.                                                   | `tests/ui/contact.spec.ts`                 |
| `types.ts`                     | TypeScript types: `UserAccount`, `Credentials`, `PaymentCard`.                                | everywhere                                 |
| `index.ts`                     | Loads, validates and exports all of the above.                                                | everywhere                                 |

## Exports of index.ts

| Export                  | What it is                                                     |
| ----------------------- | -------------------------------------------------------------- |
| `searchTerms`           | The entries of `search-terms.json`.                            |
| `catalogFilters`        | `{ categories, brands }` from `catalog-filters.json`.          |
| `methodNotAllowedCases` | The entries of `method-not-allowed.json`.                      |
| `testCard`              | The valid test card.                                           |
| `invalidCard`           | Card data that is wrong in every field (used to show BUG-006). |
| `uploadFile`            | Absolute path of the upload file.                              |

Users are not stored here: every test creates a fresh one with `buildUser()` from `src/utils/userFactory.ts`.
