# tests/ui: feature tests in the browser

Each file tests one feature of the website through its pages, the way a user would: clicking, typing and reading the screen.

| File                 | Feature                                                            | Test IDs                              |
| -------------------- | ------------------------------------------------------------------ | ------------------------------------- |
| `auth.spec.ts`       | Login and logout                                                   | LOGIN-01 … LOGIN-13, LOGOUT-01        |
| `signup.spec.ts`     | Creating an account (both steps)                                   | SIGNUP-01 … SIGNUP-10                 |
| `account.spec.ts`    | Deleting an account                                                | ACCOUNT-01                            |
| `home.spec.ts`       | Home page: menu link, scrolling, recommended items, fonts          | HOME-01 … HOME-05                     |
| `products.spec.ts`   | Product list, details, search, category and brand filters, reviews | PROD, SEARCH, CATEGORY, BRAND, REVIEW |
| `cart.spec.ts`       | Shopping cart                                                      | CART-01 … CART-12                     |
| `checkout.spec.ts`   | Checkout page                                                      | CHECKOUT-01 … CHECKOUT-06             |
| `payment.spec.ts`    | Payment and after-payment state                                    | PAYMENT-01 … PAYMENT-03               |
| `contact.spec.ts`    | Contact form                                                       | CONTACT-01 … CONTACT-04               |
| `newsletter.spec.ts` | Footer newsletter subscription                                     | NEWSLETTER-01 … NEWSLETTER-05         |

Details of every test: [../TEST_CATALOG.md](../TEST_CATALOG.md#ui-tests).

Run them:

```bash
npx playwright test tests/ui --project=chromium            # all UI tests in Chromium
npx playwright test tests/ui/cart.spec.ts --headed         # one file, with a visible browser
npx playwright test --grep "CART-05"                       # one test by its ID
```
