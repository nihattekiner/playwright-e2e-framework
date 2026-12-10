# Bug Reports: automationexercise.com

Defects and inconsistencies found on the system under test while building this framework.

Rules for this file:

- Only behaviour that was **actually observed** is reported. Every report below was reproduced on 2026-12-10 on the live site. BUG-001 to BUG-007 are pinned by automated tests; BUG-008 and BUG-009 were found in a Playwright trace and confirmed with direct requests.
- A test that documents a defect carries an `issue` annotation (see [`tests/TEST_CATALOG.md`](../tests/TEST_CATALOG.md#annotations)). It passes while the defect exists. When the site is fixed, the test fails, and the report can be closed.
- Severity reflects a real shop. automationexercise.com is a practice site, so none of these affect real customers.

| ID      | Title                                                       | Severity | Pinned by                          |
| ------- | ----------------------------------------------------------- | -------- | ---------------------------------- |
| BUG-001 | API returns HTTP 200 for error responses                    | Medium   | every `@negative` API test         |
| BUG-002 | API serves JSON with an HTML content type                   | Low      | `ApiClient` (parses text)          |
| BUG-003 | No password policy and no phone-number validation           | High     | SIGNUP-10, API-ACCOUNT-05          |
| BUG-004 | Unsupported methods are rejected in two different ways      | Low      | API-METHOD (3 cases)               |
| BUG-005 | Email lookup is case-sensitive                              | Low      | API-LOGIN-08                       |
| BUG-006 | Payment accepts invalid card data                           | High     | PAYMENT-03                         |
| BUG-007 | Request and response use different names for the birth day  | Low      | API-ACCOUNT-08                     |
| BUG-008 | Web fonts are loaded over HTTP and blocked as mixed content | Low      | trace of E2E-01 (console)          |
| BUG-009 | Cart and checkout stylesheet returns 404                    | Low      | trace of E2E-01 (console, network) |

---

## BUG-001: API returns HTTP 200 for error responses

| Field     | Value                                                                                                    |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Component | Public API (`/api/*`)                                                                                    |
| Severity  | Medium: HTTP clients, monitoring and caches that rely on the status code treat every error as a success. |

**Steps to reproduce**

1. Send `POST https://automationexercise.com/api/verifyLogin` with form data `email=nobody@example.com&password=x`.
2. Read the status line and the body.

**Expected.** HTTP `404 Not Found` (or `401`).

**Actual.** HTTP `200 OK` with body `{"responseCode": 404, "message": "User not found!"}`. The same pattern applies to `400` (missing parameter) and most `405` responses.

**Evidence.** All `@negative` API tests assert HTTP 200 together with a 4xx `responseCode`, and pass.

---

## BUG-002: API serves JSON with an HTML content type

| Field     | Value                                                             |
| --------- | ----------------------------------------------------------------- |
| Component | Public API (`/api/*`)                                             |
| Severity  | Low: strict clients refuse to parse the body or treat it as HTML. |

**Steps to reproduce.** `curl -i https://automationexercise.com/api/productsList`

**Expected.** `Content-Type: application/json`.

**Actual.** `Content-Type: text/html; charset=utf-8`, with a JSON body.

**Evidence.** Observed on every `/api/*` endpoint that answers in the `responseCode` style. `ApiClient` parses the response text itself for this reason.

---

## BUG-003: No password policy and no phone-number validation

| Field     | Value                                                                                         |
| --------- | --------------------------------------------------------------------------------------------- |
| Component | Signup form (`/signup`) and `POST /api/createAccount`                                         |
| Severity  | High in a real shop: accounts protected by a one-character password are trivial to take over. |

**Steps to reproduce**

1. On `/login`, sign up with a new email.
2. On "Enter Account Information", enter `a` as the password and fill the other required fields.
3. Click **Create Account**.

Or through the API: `POST /api/createAccount` with `password=a` and `mobile_number=abc`.

**Expected.** The password is rejected (for example, at least 8 characters), and the mobile number accepts digits only.

**Actual.** "Account Created!" / `{"responseCode": 201, "message": "User created!"}`. The password field has no `minlength` or `pattern`, the server applies no rule, and `verifyLogin` then accepts the one-character password.

**Evidence.** SIGNUP-10 (UI) and API-ACCOUNT-05 (API).

---

## BUG-004: Unsupported methods are rejected in two different ways

| Field     | Value                                                              |
| --------- | ------------------------------------------------------------------ |
| Component | Public API                                                         |
| Severity  | Low: clients need two error-handling paths for the same situation. |

**Steps to reproduce**

1. `POST /api/productsList`
2. `GET /api/createAccount`

**Expected.** The same response format for the same kind of error.

**Actual.**

- Step 1: HTTP 200, `{"responseCode": 405, "message": "This request method is not supported."}` (the documented style).
- Step 2: HTTP **405**, `Content-Type: application/json`, `{"detail": "Method \"GET\" not allowed."}`. The same happens for `POST /api/updateAccount` and `POST /api/deleteAccount`.

**Evidence.** API-METHOD tests; `src/data/method-not-allowed.json` records which endpoint uses which style.

---

## BUG-005: Email lookup is case-sensitive

| Field     | Value                                                                  |
| --------- | ---------------------------------------------------------------------- |
| Component | `POST /api/verifyLogin`                                                |
| Severity  | Low: a user who types their email with a capital letter cannot log in. |

**Steps to reproduce.** Create an account with `john@example.com`. Send `POST /api/verifyLogin` with `email=JOHN@EXAMPLE.COM` and the correct password.

**Expected.** `200 "User exists!"`. Email domains are case-insensitive by standard, and most systems treat the whole address case-insensitively.

**Actual.** `{"responseCode": 404, "message": "User not found!"}`.

**Evidence.** API-LOGIN-08.

---

## BUG-006: Payment accepts invalid card data

| Field     | Value                                                                      |
| --------- | -------------------------------------------------------------------------- |
| Component | Payment form (`/payment`)                                                  |
| Severity  | High in a real shop: orders are confirmed without a usable payment method. |

**Steps to reproduce**

1. Log in, add a product to the cart, proceed to checkout and click **Place Order**.
2. Enter name `X`, card number `abcd`, CVC `zz`, expiry month `13`, expiry year `1999`.
3. Click **Pay and Confirm Order**.

**Expected.** Each field is rejected: the card number must be digits with a valid length, the CVC 3–4 digits, the month 01–12, and the card must not be expired.

**Actual.** "Order Placed!", and the cart is emptied. The fields are plain text inputs with only `required`, and the server accepts any value.

**Evidence.** PAYMENT-03.

---

## BUG-007: Request and response use different names for the birth day

| Field     | Value                                                        |
| --------- | ------------------------------------------------------------ |
| Component | `POST /api/createAccount` vs `GET /api/getUserDetailByEmail` |
| Severity  | Low: clients have to map field names between write and read. |

**Steps to reproduce.** Create an account with `birth_date=15`. Call `GET /api/getUserDetailByEmail?email=...`.

**Expected.** The response uses the same field name as the request (`birth_date`).

**Actual.** The response contains `"birth_day": "15"` and no `birth_date`.

**Evidence.** API-ACCOUNT-08.

---

## BUG-008: Web fonts are loaded over HTTP and blocked as mixed content

| Field     | Value                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| Component | `static/css/main.css`, used by every page                                                                      |
| Severity  | Low: the site falls back to default fonts on every page, and the browser console shows 3 errors per page load. |

**Steps to reproduce**

1. Open <https://automationexercise.com> with the browser's developer tools open.
2. Look at the Console.

**Expected.** Fonts load over HTTPS; no console errors.

**Actual.** `main.css` contains three `@import url(http://fonts.googleapis.com/css?family=...)` rules (Roboto, Open Sans, Abel). Because the page itself is served over HTTPS, the browser blocks them: _"Mixed Content: The page at 'https://automationexercise.com/...' was loaded over HTTPS, but requested an insecure stylesheet 'http://fonts.googleapis.com/...'. This request has been blocked."_

**Evidence.** The trace of E2E-01 records 24 such console errors in one journey (3 per page load). The `@import` lines were confirmed by requesting `/static/css/main.css` directly.

**Suggested fix.** Change the three URLs to `https://`.

---

## BUG-009: Cart and checkout stylesheet returns 404

| Field     | Value                                                                    |
| --------- | ------------------------------------------------------------------------ |
| Component | `/view_cart`, `/checkout`                                                |
| Severity  | Low: the styles meant for the cart and checkout pages are never applied. |

**Steps to reproduce**

1. Open `/checkout` (logged in, with a product in the cart) with developer tools open.
2. Look at the Console and the Network tab.

**Expected.** `/static/css/cart_checkout.css` loads with status 200 and `Content-Type: text/css`.

**Actual.** The page links `<link href="/static/css/cart_checkout.css" rel="stylesheet">`, but the request returns **HTTP 404** with the site's HTML error page (`Content-Type: text/html`). The browser refuses it: _"Refused to apply style from '.../cart_checkout.css' because its MIME type ('text/html') is not a supported stylesheet MIME type."_

**Evidence.** Console and network entries in the trace of E2E-01; confirmed with a direct request to `/static/css/cart_checkout.css` (404).
