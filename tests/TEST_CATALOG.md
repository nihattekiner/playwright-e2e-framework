# Test Catalog

Every test in this repository, what it proves, and how tests are labelled. The test ID in square brackets (for example `[LOGIN-03]`) is part of each test's title, so you can find a test in the code, the terminal and the HTML report by its ID.

- **107 test cases**: 64 UI and E2E, 43 API.
- **170 executions** per full run, because UI tests run in several browsers (see [Where each test runs](#where-each-test-runs)).

## Contents

- [How tests are labelled](#how-tests-are-labelled)
  - [Tags](#tags)
  - [Annotations](#annotations)
  - [Other Playwright building blocks used in the specs](#other-playwright-building-blocks-used-in-the-specs)
- [Where each test runs](#where-each-test-runs)
- [UI tests](#ui-tests)
- [End-to-end tests](#end-to-end-tests)
- [API tests](#api-tests)
- [Test design techniques used](#test-design-techniques-used)

---

## How tests are labelled

### Tags

A tag is a label that starts with `@`. Tags are set in the test's options, `{ tag: ['@smoke', '@regression'] }`, and are used to choose which tests to run:

```bash
npx playwright test --grep @smoke                 # only smoke tests
npx playwright test --grep "@negative|@edge"      # negative OR edge tests
npx playwright test --grep-invert @security       # everything except security tests
```

| Tag           | Meaning                                                                                                                                               | When to run it                                      |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `@smoke`      | The most important paths: if one fails, the site is not usable (log in, register, view a product, add to cart, buy).                                  | Before anything else; after every deployment. Fast. |
| `@regression` | The full regression set. Every UI, E2E and API test has it.                                                                                           | Nightly and before a release.                       |
| `@negative`   | Invalid input or a forbidden action (empty field, wrong password, unsupported HTTP method). The test passes when the site **rejects** it correctly.   | With regression.                                    |
| `@edge`       | Boundary or unusual but valid situations (very large quantity, letter case, empty search, spaces around an email).                                    | With regression.                                    |
| `@security`   | Checks with a security angle: SQL-injection-style input, script in a search term, weak passwords, changing someone else's data with a wrong password. | With regression; when reviewing security.           |
| `@api`        | Talks to the REST API only; no browser is opened.                                                                                                     | Any time; very fast.                                |
| `@e2e`        | A complete customer journey across several pages.                                                                                                     | With smoke and regression.                          |

A test can have several tags. `[LOGIN-11]` has `@regression @negative @edge @security`.

### Annotations

An annotation is a note attached to a test. The HTML report shows it under the test's title.

| Annotation type  | Where it comes from                                                                   | Meaning                                                                                                                                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `issue`          | Written in the test: `{ annotation: { type: 'issue', description: 'BUG-003: ...' } }` | This test documents a **known defect**. It passes as long as the site still behaves this way; if the site gets fixed, the test fails, and that failure is the signal to close the bug report. Full reports: [`docs/BUG_REPORTS.md`](../docs/BUG_REPORTS.md). |
| `infrastructure` | Added automatically by `src/fixtures/network.fixture.ts`                              | The test failed after the site returned a server error (503, Cloudflare 520...). The failure was most likely an outage, not a product defect.                                                                                                                |

Tests with an `issue` annotation (called _characterization tests_): `[SIGNUP-10]`, `[PAYMENT-03]`, `[API-ACCOUNT-05]`, `[API-ACCOUNT-08]`, `[API-LOGIN-08]` and the three "real HTTP 405" cases of `[API-METHOD]`.

### Other Playwright building blocks used in the specs

| Code                                                              | Meaning                                                                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `test.describe('Cart', ...)`                                      | Groups tests under a heading in the report.                                                                                                |
| `test('[CART-01] ...', { tag }, async ({ fixtures }) => { ... })` | One test. The names inside `({ })` are fixtures: things prepared for the test (see [`src/fixtures/README.md`](../src/fixtures/README.md)). |
| `test.step('log in', ...)`                                        | A named part of a long test; each step appears separately in the report and the trace.                                                     |
| `for (const x of data) { test(...) }`                             | Data-driven test: one test per entry of a data file in `src/data`.                                                                         |
| `expect.poll(...)`                                                | A check that is retried, used to read the browser's built-in form validation.                                                              |

All Playwright terms are explained in [`docs/PLAYWRIGHT_GLOSSARY.md`](../docs/PLAYWRIGHT_GLOSSARY.md).

---

## Where each test runs

| Project                   | Runs                                                 | Executions |
| ------------------------- | ---------------------------------------------------- | :--------: |
| `api`                     | All API tests, without a browser.                    |     43     |
| `chromium`                | All UI and E2E tests.                                |     64     |
| `firefox`                 | UI and E2E tests **except** `@negative` and `@edge`. |     29     |
| `webkit` (Safari engine)  | Same as Firefox.                                     |     29     |
| `mobile-chrome` (Pixel 7) | Only `@smoke` UI and E2E tests.                      |     5      |
| **Total**                 |                                                      |  **170**   |

Negative and edge cases check form rules and calculations that do not depend on the browser engine, so they run in Chromium only. Every happy path runs in all three engines.

---

## UI tests

Folder: [`tests/ui`](ui). Legend: ✅ positive (the action should work) · ❌ negative (the site should refuse) · 🔶 edge (boundary or unusual case).

### Login and logout: `auth.spec.ts`

| ID        | Type | Test                         | What it proves                                                            |
| --------- | :--: | ---------------------------- | ------------------------------------------------------------------------- |
| LOGIN-01  |  ✅  | Valid credentials            | A registered user logs in; header shows "Logged in as {name}" and Logout. |
| LOGIN-02  |  ❌  | Wrong password               | "Your email or password is incorrect!" is shown; no login.                |
| LOGIN-03  |  ❌  | Unregistered email           | Same error message for an email that does not exist.                      |
| LOGIN-04  |  ❌  | Both fields empty            | The browser blocks the form (email is required); no request is sent.      |
| LOGIN-05  |  ❌  | Empty email, password filled | The browser blocks the form on the email field.                           |
| LOGIN-06  |  ❌  | Email filled, empty password | The browser blocks the form on the password field.                        |
| LOGIN-07  |  ❌  | Email without an at sign     | The browser rejects "not-an-email" as an invalid email address.           |
| LOGIN-08  | ❌🔶 | One-character password       | A too-short password gives the normal error, no crash, no login.          |
| LOGIN-09  | ❌🔶 | Password in upper case       | Passwords are case-sensitive.                                             |
| LOGIN-10  |  🔶  | Spaces around the email      | Leading and trailing spaces are ignored; login works.                     |
| LOGIN-11  | ❌🔶 | SQL-injection-style password | `' OR '1'='1' --` does not bypass the login.                              |
| LOGIN-12  |  🔶  | Page reload                  | The session survives a refresh.                                           |
| LOGOUT-01 |  ✅  | Logout                       | Back on /login, header shows "Signup / Login", user name gone.            |

### Signup: `signup.spec.ts`

| ID        | Type | Test                     | What it proves                                                                                                         |
| --------- | :--: | ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| SIGNUP-01 |  ✅  | Register with all fields | Both steps work; "Account Created!"; user is logged in afterwards.                                                     |
| SIGNUP-02 |  ❌  | Email already registered | "Email Address already exist!" is shown.                                                                               |
| SIGNUP-03 |  ❌  | Empty name               | The browser blocks step 1.                                                                                             |
| SIGNUP-04 |  ❌  | Empty email              | The browser blocks step 1.                                                                                             |
| SIGNUP-05 |  ❌  | Email without an at sign | The browser rejects the invalid email in step 1.                                                                       |
| SIGNUP-06 |  ✅  | Step 2 pre-filled        | Name is carried over; email is carried over and locked.                                                                |
| SIGNUP-07 |  ✅  | Required fields          | Password, names, address, country, state, city, zipcode, mobile are required; company and address line 2 are optional. |
| SIGNUP-08 |  ❌  | Empty password           | The browser blocks "Create Account"; no account is created.                                                            |
| SIGNUP-09 |  🔶  | Only mandatory fields    | An account can be created without title, birth date, company or address line 2.                                        |
| SIGNUP-10 |  🔶  | One-character password   | **Known defect BUG-003**: the password "a" is accepted.                                                                |

### Account: `account.spec.ts`

| ID         | Type | Test                       | What it proves                                                                  |
| ---------- | :--: | -------------------------- | ------------------------------------------------------------------------------- |
| ACCOUNT-01 |  ✅  | Delete account from the UI | "Account Deleted!"; user logged out; the API no longer accepts the credentials. |

### Products, search, filters, reviews: `products.spec.ts`

| ID            | Type | Test                                             | What it proves                                                                                        |
| ------------- | :--: | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| PROD-01       |  ✅  | Product list                                     | The page shows as many products as the API returns.                                                   |
| PROD-02       |  ✅  | Product detail                                   | Name, price, category, availability, condition and brand match the API.                               |
| SEARCH-01     |  ✅  | Search "top"                                     | The page shows as many results as the search API.                                                     |
| SEARCH-02     |  ❌  | Search with no matches                           | "Searched Products" heading with zero products, no error.                                             |
| SEARCH-03     |  🔶  | Search "TOP"                                     | Search ignores letter case (same count as "top" in the API).                                          |
| SEARCH-04     |  🔶  | Empty search                                     | The full product list is shown.                                                                       |
| SEARCH-05     |  🔶  | Script in the search term                        | `<script>alert("xss")</script>` is not executed (no alert pop-up).                                    |
| CATEGORY (×3) |  ✅  | Women > Dress, Men > Jeans, Kids > Tops & Shirts | The right heading and products for each category. Data: `src/data/catalog-filters.json`.              |
| BRAND (×3)    |  ✅  | Polo, H&M, Biba                                  | The brand page, the sidebar count "(n)" and the API all agree. Data: `src/data/catalog-filters.json`. |
| REVIEW-01     |  ✅  | Write a review                                   | "Thank you for your review." is shown.                                                                |
| REVIEW-02     |  ❌  | Review with empty text                           | The browser blocks the form.                                                                          |
| REVIEW-03     |  ❌  | Review with an invalid email                     | The browser blocks the form.                                                                          |

### Cart: `cart.spec.ts`

| ID      | Type | Test                            | What it proves                                                  |
| ------- | :--: | ------------------------------- | --------------------------------------------------------------- |
| CART-01 |  ✅  | Two products                    | Two rows with the API's price, quantity 1 and correct totals.   |
| CART-02 |  ✅  | Quantity 4 from the detail page | Quantity 4, total = price × 4.                                  |
| CART-03 |  ✅  | Remove the only product         | "Cart is empty!".                                               |
| CART-04 |  🔶  | New visitor                     | The cart starts empty.                                          |
| CART-05 |  🔶  | Same product twice              | One row with quantity 2, not two rows.                          |
| CART-06 |  ✅  | Remove one of two               | The other product stays.                                        |
| CART-07 |  ✅  | Guest cart, then login          | Items added as a guest are still there after logging in.        |
| CART-08 |  🔶  | Quantity 25                     | Large quantities are multiplied correctly.                      |
| CART-09 |  ✅  | Continue Shopping               | The "Added!" pop-up closes; the user stays on the product list. |

### Checkout: `checkout.spec.ts`

| ID          | Type | Test            | What it proves                                                         |
| ----------- | :--: | --------------- | ---------------------------------------------------------------------- |
| CHECKOUT-01 |  ✅  | Logged-in order | Delivery address shows the user's data; the order is placed.           |
| CHECKOUT-02 |  ❌  | Guest checkout  | A guest is asked to register or log in first.                          |
| CHECKOUT-03 |  ✅  | Billing address | The billing address equals the delivery address.                       |
| CHECKOUT-04 |  🔶  | Total amount    | "Total Amount" = sum of line totals (one product twice, another once). |

### Payment: `payment.spec.ts`

| ID         | Type | Test                     | What it proves                                                                               |
| ---------- | :--: | ------------------------ | -------------------------------------------------------------------------------------------- |
| PAYMENT-01 |  ❌  | Empty payment form       | All five card fields are required; an empty form is blocked.                                 |
| PAYMENT-02 |  ✅  | After a successful order | The cart is empty.                                                                           |
| PAYMENT-03 |  🔶  | Invalid card data        | **Known defect BUG-006**: letters as card number, month 13 and an expired year are accepted. |

### Contact form: `contact.spec.ts`

| ID         | Type | Test                       | What it proves                                                  |
| ---------- | :--: | -------------------------- | --------------------------------------------------------------- |
| CONTACT-01 |  ✅  | Message with an attachment | The success message appears.                                    |
| CONTACT-02 |  ❌  | Empty email                | The browser blocks the form (email is the only required field). |
| CONTACT-03 |  ❌  | Invalid email              | The browser blocks the form.                                    |

### Newsletter: `newsletter.spec.ts`

| ID            | Type | Test          | What it proves                            |
| ------------- | :--: | ------------- | ----------------------------------------- |
| NEWSLETTER-01 |  ✅  | Subscribe     | "You have been successfully subscribed!". |
| NEWSLETTER-02 |  ❌  | Empty email   | The browser blocks the subscription.      |
| NEWSLETTER-03 |  ❌  | Invalid email | The browser blocks the subscription.      |

---

## End-to-end tests

Folder: [`tests/e2e`](e2e).

| ID     | Test                             | Steps                                                                                                                                                                                                                                             |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E2E-01 | Existing customer buys a product | Account created by API → log in → search "jean" → add the first result → cart shows the API price → checkout shows the address → pay → "Order Placed!" → download the invoice and check it contains the price → log out → account deleted by API. |
| E2E-02 | Guest registers during checkout  | Add a product as a guest → checkout asks to register → register a new account in the UI → the cart still holds the product → checkout with the new address → pay → "Order Placed!" → account deleted by API.                                      |

---

## API tests

Folder: [`tests/api`](api). The API answers HTTP 200 for almost everything; the real result is the `responseCode` in the body (see [`src/api/README.md`](../src/api/README.md)). The "Expected" column shows that `responseCode` and message.

### Products and brands: `products.api.spec.ts`

| ID          | Request                           | Expected                                                      |
| ----------- | --------------------------------- | ------------------------------------------------------------- |
| API-PROD-01 | `GET productsList`                | 200; every product matches the schema; ids are unique.        |
| API-PROD-02 | `GET productsList`                | Every price is above 0; every audience is Women, Men or Kids. |
| API-PROD-03 | `GET brandsList`                  | 200; matches the schema; contains Polo.                       |
| API-PROD-04 | `GET brandsList` + `productsList` | Every listed brand is used by at least one product.           |

### Search: `search.api.spec.ts`

| ID              | Request                                           | Expected                                                                                   |
| --------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| API-SEARCH (×3) | `POST searchProduct` with "top", "tshirt", "jean" | 200; non-empty; at least one result mentions the term. Data: `src/data/search-terms.json`. |
| API-SEARCH-01   | `POST searchProduct` without the parameter        | 400 "Bad request, search_product parameter is missing in POST request."                    |
| API-SEARCH-02   | term with no matches                              | 200 with an empty list.                                                                    |
| API-SEARCH-03   | "TOP" vs "top"                                    | Same products.                                                                             |
| API-SEARCH-04   | empty term                                        | The whole catalogue.                                                                       |

### Verify login: `verify-login.api.spec.ts`

| ID           | Request                | Expected                                                                   |
| ------------ | ---------------------- | -------------------------------------------------------------------------- |
| API-LOGIN-01 | valid email + password | 200 "User exists!"                                                         |
| API-LOGIN-02 | wrong password         | 404 "User not found!"                                                      |
| API-LOGIN-03 | unregistered email     | 404 "User not found!"                                                      |
| API-LOGIN-04 | password only          | 400 "Bad request, email or password parameter is missing in POST request." |
| API-LOGIN-05 | email only             | 400, same message                                                          |
| API-LOGIN-06 | no parameters          | 400, same message                                                          |
| API-LOGIN-07 | password in upper case | 404 (passwords are case-sensitive)                                         |
| API-LOGIN-08 | email in upper case    | 404. **Known defect BUG-005**: email lookup is case-sensitive.             |

### Accounts: `account.api.spec.ts`

| ID             | Request                                            | Expected                                                                                          |
| -------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| API-ACCOUNT-01 | create → get → update → get → delete → verifyLogin | 201, 200 with matching data, 200, 200 with new data, 200, then 404.                               |
| API-ACCOUNT-02 | create with an existing email                      | 400 "Email already exists!"                                                                       |
| API-ACCOUNT-03 | create without email                               | 400 "Bad request, email parameter is missing in POST request."                                    |
| API-ACCOUNT-04 | create without name                                | 400 "Bad request, name parameter is missing in POST request."                                     |
| API-ACCOUNT-05 | create with password "a" and mobile "abc"          | 201. **Known defect BUG-003**.                                                                    |
| API-ACCOUNT-06 | get an unknown email                               | 404 "Account not found with this email, try another email!"                                       |
| API-ACCOUNT-07 | get without email                                  | 400 "Bad request, email parameter is missing in GET request."                                     |
| API-ACCOUNT-08 | get details                                        | The field is called `birth_day`, though the request sends `birth_date`. **Known defect BUG-007**. |
| API-ACCOUNT-09 | update an unknown account                          | 404 "Account not found!"                                                                          |
| API-ACCOUNT-10 | update with a wrong password                       | 404, and the name is unchanged.                                                                   |
| API-ACCOUNT-11 | delete with a wrong password                       | 404, and the account still exists.                                                                |
| API-ACCOUNT-12 | delete without email                               | 400 "Bad request, email parameter is missing in DELETE request."                                  |
| API-ACCOUNT-13 | delete the same account twice                      | 200, then 404 "Account not found!"                                                                |

### Unsupported HTTP methods: `method-not-allowed.api.spec.ts`

Data: `src/data/method-not-allowed.json`. One test per row.

| Request                                                                                                                                                                | Expected                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `POST productsList`, `PUT brandsList`, `POST brandsList`, `GET searchProduct`, `GET verifyLogin`, `PUT verifyLogin`, `DELETE verifyLogin`, `POST getUserDetailByEmail` | HTTP 200 with 405 "This request method is not supported."                                                                        |
| `GET createAccount`, `POST updateAccount`, `POST deleteAccount`                                                                                                        | A real HTTP 405 with `{"detail": "Method \"X\" not allowed."}`. **Known defect BUG-004**: inconsistent with the endpoints above. |

---

## Test design techniques used

| Technique                                                                                    | Where                                                                   |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Equivalence partitioning**: one test per class of input (valid, empty, malformed, unknown) | Login, signup, contact, newsletter, review forms; API parameters.       |
| **Boundary values**: smallest and unusually large values                                     | One-character password, quantity 25, empty search term.                 |
| **State transitions**: guest → logged in → logged out → deleted                              | CART-07, LOGOUT-01, ACCOUNT-01, E2E-02, API-ACCOUNT-01, API-ACCOUNT-13. |
| **Cross-layer checks**: the UI compared with the API                                         | PROD-01, PROD-02, SEARCH-01, BRAND, CART-01, ACCOUNT-01.                |
| **Data-driven testing**: inputs from JSON files                                              | API-SEARCH, CATEGORY, BRAND, API-METHOD.                                |
| **Characterization tests**: tests that pin down known defects                                | Tests with an `issue` annotation.                                       |
| **Basic security checks**                                                                    | LOGIN-11, SEARCH-05, SIGNUP-10, API-ACCOUNT-10, API-ACCOUNT-11.         |
