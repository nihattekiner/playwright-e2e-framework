# tests: the test specs

## What this folder is for

Every file here whose name ends in `.spec.ts` contains tests. Playwright finds and runs them automatically.

| Folder        | What it tests                                                                                                                    | Browser? |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------- |
| [`ui/`](ui)   | One feature of the website at a time: login, signup, home page, products, cart, checkout, payment, contact, newsletter, account. | Yes      |
| [`e2e/`](e2e) | Complete customer journeys across many pages.                                                                                    | Yes      |
| [`api/`](api) | The REST API directly.                                                                                                           | No       |

**[TEST_CATALOG.md](TEST_CATALOG.md)** lists every test, what it proves, and what each tag and annotation means. Start there.

## How a spec is written

```ts
import { expect, test } from '../../src/fixtures'; // test + fixtures

test.describe('Cart', () => {
  // a group in the report
  test(
    '[CART-03] removing the only product empties the cart', // ID + what it proves
    { tag: '@regression' }, // labels for --grep
    async ({ productsPage, cartPage }) => {
      // fixtures it needs
      await productsPage.goto(); // arrange / act
      await productsPage.addToCart('Blue Top');
      await productsPage.cartModal.viewCart();
      await cartPage.row('Blue Top').deleteButton.click();

      await expect(cartPage.emptyCartMessage).toBeVisible(); // assert
    },
  );
});
```

## Rules every spec follows

- **Independent.** A test creates its own data (API-created user, its own cart) and cleans up. Tests can run in any order and in parallel.
- **No fixed waits.** No `waitForTimeout`. Playwright's actions and `expect` wait automatically.
- **No selectors in specs.** Specs use page objects (`src/pages`); locators live there.
- **One behaviour per test**, named after what it proves, with an ID in square brackets.
- **Data from `src/data`**, not hard-coded, when the same values drive several tests.
