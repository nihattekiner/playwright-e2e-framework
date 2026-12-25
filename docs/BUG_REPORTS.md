# Bug Reports: automationexercise.com

Defects and inconsistencies found on the system under test while building this framework.

Rules for this file:

- Only behaviour that was **actually observed** on the live site is reported: BUG-001 to BUG-009 on 2026-12-10, BUG-010 to BUG-016 on 2026-12-25.
- Every report is pinned by at least one automated test with an `issue` annotation (see [`tests/TEST_CATALOG.md`](../tests/TEST_CATALOG.md#annotations)). The test passes while the defect exists. When the site is fixed, the test fails, and the report can be closed.
- Severity reflects a real shop. automationexercise.com is a practice site, so none of these affect real customers.

| ID      | Title                                                                 | Severity | Pinned by                                     |
| ------- | --------------------------------------------------------------------- | -------- | --------------------------------------------- |
| BUG-001 | API returns HTTP 200 for error responses                              | Medium   | API-LOGIN-03 (and every `@negative` API test) |
| BUG-002 | API serves JSON with an HTML content type                             | Low      | API-PROD-05                                   |
| BUG-003 | No password policy and no phone-number validation                     | High     | SIGNUP-10, API-ACCOUNT-05                     |
| BUG-004 | Unsupported methods are rejected in two different ways                | Low      | API-METHOD (3 cases)                          |
| BUG-005 | Email lookup is case-sensitive                                        | Medium   | LOGIN-13, API-LOGIN-08, API-ACCOUNT-16        |
| BUG-006 | Payment accepts invalid card data                                     | High     | PAYMENT-03                                    |
| BUG-007 | Request and response use different names for the birth day            | Low      | API-ACCOUNT-08                                |
| BUG-008 | Web fonts are loaded over HTTP and blocked as mixed content           | Low      | HOME-05                                       |
| BUG-009 | Checkout stylesheet returns 404                                       | Low      | CHECKOUT-06                                   |
| BUG-010 | The cart accepts a quantity below 1 and shows a negative total        | High     | CART-11                                       |
| BUG-011 | An empty or decimal quantity causes a server error without a message  | Medium   | CART-12                                       |
| BUG-012 | Checkout and payment open without login and with an empty cart        | Medium   | CHECKOUT-05                                   |
| BUG-013 | Personal data can be read with only an email address                  | High     | API-ACCOUNT-19                                |
| BUG-014 | A recommended product shows its price instead of its name             | Low      | HOME-04                                       |
| BUG-015 | The account API accepts an invalid email and an impossible birth date | Medium   | API-ACCOUNT-15                                |
| BUG-016 | Contact, review and newsletter forms report success but send nothing  | High     | CONTACT-04, REVIEW-04, NEWSLETTER-05          |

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

**Evidence.** API-LOGIN-03. All `@negative` API tests assert HTTP 200 together with a 4xx `responseCode`, and pass.

---

## BUG-002: API serves JSON with an HTML content type

| Field     | Value                                                             |
| --------- | ----------------------------------------------------------------- |
| Component | Public API (`/api/*`)                                             |
| Severity  | Low: strict clients refuse to parse the body or treat it as HTML. |

**Steps to reproduce.** `curl -i https://automationexercise.com/api/productsList`

**Expected.** `Content-Type: application/json`.

**Actual.** `Content-Type: text/html; charset=utf-8`, with a JSON body.

**Evidence.** API-PROD-05. Observed on every `/api/*` endpoint that answers in the `responseCode` style; `ApiClient` parses the response text itself for this reason.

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

| Field     | Value                                                                                                                   |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| Component | Login form (`/login`), `POST /api/verifyLogin`, `POST /api/createAccount`                                               |
| Severity  | Medium: a user who types their email with a capital letter cannot log in, and the same address can be registered twice. |

**Steps to reproduce**

1. Create an account with `john@example.com`.
2. Log in on `/login` with `JOHN@EXAMPLE.COM` and the correct password (or send the same values to `POST /api/verifyLogin`).
3. Send `POST /api/createAccount` with `email=JOHN@EXAMPLE.COM`.

**Expected.** Step 2 logs in. Step 3 is refused with "Email already exists!". Email domains are case-insensitive by standard, and most systems treat the whole address case-insensitively.

**Actual.** Step 2: "Your email or password is incorrect!" in the UI, `{"responseCode": 404, "message": "User not found!"}` in the API. Step 3: `{"responseCode": 201, "message": "User created!"}`, a second account.

**Evidence.** LOGIN-13, API-LOGIN-08, API-ACCOUNT-16.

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

**Evidence.** HOME-05 checks the `@import` lines of `/static/css/main.css`. The trace of E2E-01 records 24 such console errors in one journey (3 per page load).

**Suggested fix.** Change the three URLs to `https://`.

---

## BUG-009: Checkout stylesheet returns 404

| Field     | Value                                                          |
| --------- | -------------------------------------------------------------- |
| Component | `/checkout`                                                    |
| Severity  | Low: the styles meant for the checkout page are never applied. |

**Steps to reproduce**

1. Open `/checkout` with developer tools open.
2. Look at the Console and the Network tab.

**Expected.** `/static/css/cart_checkout.css` loads with status 200 and `Content-Type: text/css`.

**Actual.** The page links `<link href="/static/css/cart_checkout.css" rel="stylesheet">`, but the request returns **HTTP 404** with the site's HTML error page (`Content-Type: text/html`). The browser refuses it: _"Refused to apply style from '.../cart_checkout.css' because its MIME type ('text/html') is not a supported stylesheet MIME type."_

**Evidence.** CHECKOUT-06; first seen in the console and network entries of the E2E-01 trace.

---

## BUG-010: The cart accepts a quantity below 1 and shows a negative total

| Field     | Value                                                                                |
| --------- | ------------------------------------------------------------------------------------ |
| Component | Product page (`/product_details/{id}`), `GET /add_to_cart/{id}`, cart (`/view_cart`) |
| Severity  | High in a real shop: a negative line lowers the amount of the whole order.           |

**Steps to reproduce**

1. Open `/product_details/1` (Blue Top, Rs. 500).
2. Type `-1` in the quantity box and click **Add to cart**.
3. Click **View Cart**.

**Expected.** The quantity is refused: the box itself says `min="1"`.

**Actual.** "Added!", and the cart shows quantity `-1` and total `Rs. -500`. Quantity `0` is accepted too (total `Rs. 0`). The button does not submit a form, so the browser never checks `min`, and the server does not check the value either.

Checkout uses the negative line: one "Sleeveless Dress" (Rs. 1000) together with -1 "Blue Top" gives "Total Amount Rs. 500".

**Evidence.** CART-11.

---

## BUG-011: An empty or decimal quantity causes a server error without a message

| Field     | Value                                                           |
| --------- | --------------------------------------------------------------- |
| Component | `GET /add_to_cart/{id}`, `static/js/cart.js`                    |
| Severity  | Medium: the shopper clicks **Add to cart** and nothing happens. |

**Steps to reproduce**

1. Open `/product_details/1`.
2. Clear the quantity box and click **Add to cart** (or type `1.5`).

**Expected.** A message such as "Please enter a whole number of 1 or more".

**Actual.** `GET /add_to_cart/1?quantity=` returns **HTTP 500**. `cart.js` handles only the success case, so the page shows neither the "Added!" pop-up nor an error, and the product is not in the cart.

**Evidence.** CART-12.

---

## BUG-012: Checkout and payment open without login and with an empty cart

| Field     | Value                                                                                      |
| --------- | ------------------------------------------------------------------------------------------ |
| Component | `/checkout`, `/payment`                                                                    |
| Severity  | Medium: the login rule exists only in the "Proceed To Checkout" button, not on the server. |

**Steps to reproduce**

1. In a new private window, without logging in and without adding a product, open `/checkout`.
2. Click **Place Order**.

**Expected.** The visitor is sent to the login page or to the empty cart. In the normal flow a guest is stopped with "Register / Login account to proceed on checkout" (CHECKOUT-02).

**Actual.** `/checkout` opens with empty address boxes and "Total Amount Rs. 0". **Place Order** leads to the payment form.

**Evidence.** CHECKOUT-05.

---

## BUG-013: Personal data can be read with only an email address

| Field     | Value                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------ |
| Component | `GET /api/getUserDetailByEmail`                                                                  |
| Severity  | High in a real shop: anyone who knows a customer's email gets their home address and birth date. |

**Steps to reproduce.** Create an account. Without a password, token or cookie, call `GET /api/getUserDetailByEmail?email=...`.

**Expected.** The request is refused unless the caller has proved to be the owner of the account.

**Actual.** `{"responseCode": 200, "user": {...}}` with full name, birth date, company, address, city and zipcode. The endpoint works as the [API list](https://automationexercise.com/api_list) describes it, so this is a flaw of the design, not of the implementation. The password is not part of the response (API-ACCOUNT-18).

**Evidence.** API-ACCOUNT-19.

---

## BUG-014: A recommended product shows its price instead of its name

| Field     | Value                                             |
| --------- | ------------------------------------------------- |
| Component | Home page, "Recommended items"                    |
| Severity  | Low: the shopper cannot tell what the product is. |

**Steps to reproduce**

1. Open the home page and scroll to "Recommended items".
2. Look at the slide with "Blue Top" and "Men Tshirt".

**Expected.** The third card is named "Sleeveless Dress" (product 3 in `GET /api/productsList`).

**Actual.** The card shows `Rs. 1000` twice: as the price and in the place of the name. The other five cards are correct.

**Evidence.** HOME-04.

---

## BUG-015: The account API accepts an invalid email and an impossible birth date

| Field     | Value                                                                                         |
| --------- | --------------------------------------------------------------------------------------------- |
| Component | `POST /api/createAccount`                                                                     |
| Severity  | Medium: accounts that can never be reached by email, and useless birth dates in the database. |

**Steps to reproduce.** Send `POST /api/createAccount` with `email=not-an-email`, `birth_date=45`, `birth_month=13`, `birth_year=3000` and valid values for the other fields.

**Expected.** `400` with a message that names the wrong field.

**Actual.** `{"responseCode": 201, "message": "User created!"}`; `verifyLogin` then accepts the account. The signup page refuses such an email, but only in the browser (`type="email"`).

**Evidence.** API-ACCOUNT-15.

---

## BUG-016: Contact, review and newsletter forms report success but send nothing

| Field     | Value                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| Component | `/contact_us`, "Write Your Review" on `/product_details/{id}`, "Subscription" in the footer of every page          |
| Severity  | High in a real shop: every customer message, review and subscription is lost, and the customer is told it arrived. |

**Steps to reproduce**

1. Open `/contact_us` with the Network tab of the developer tools open.
2. Fill in the form, click **Submit** and accept the "Press OK to proceed!" pop-up.
3. Repeat with a product review and with the newsletter box.

**Expected.** A request carries the data to the server; the success message appears after the server has accepted it.

**Actual.** The success message appears ("Success! Your details have been submitted successfully.", "Thank you for your review.", "You have been successfully subscribed!"), but no request is sent. The page's own script shows the message and then cancels the form (`return false`).

**Evidence.** CONTACT-04, REVIEW-04 and NEWSLETTER-05 record what leaves the browser. The older tests CONTACT-01, REVIEW-01 and NEWSLETTER-01 check only the message, so they passed all along.
