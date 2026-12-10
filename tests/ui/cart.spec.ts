/**
 * WHAT THIS FILE TESTS
 * The shopping cart (/view_cart): adding products from the list and from the
 * detail page, quantities, totals, removing products, and keeping the cart
 * when a guest logs in.
 *
 * Product names and prices come from the API, so a price change on the site
 * does not break the tests; only a mismatch between the API and the UI does.
 */
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema, type Product } from '../../src/api/schemas';
import type { ApiClient } from '../../src/api/ApiClient';
import { expect, test } from '../../src/fixtures';
import { parsePrice } from '../../src/utils/price';

async function firstProducts(api: ApiClient, count: number): Promise<Product[]> {
  const { products } = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);
  return products.slice(0, count);
}

const rupees = (amount: number) => `Rs. ${amount}`;

test.describe('Cart', () => {
  test(
    '[CART-01] two products added to the cart show correct price, quantity and total',
    { tag: ['@smoke', '@regression'] },
    async ({ api, productsPage, cartPage }) => {
      const [first, second] = await firstProducts(api, 2);

      await productsPage.goto();
      await productsPage.addToCart(first!.name);
      await productsPage.cartModal.continueShopping();
      await productsPage.addToCart(second!.name);
      await productsPage.cartModal.viewCart();

      await expect(cartPage.rows).toHaveCount(2);
      for (const product of [first!, second!]) {
        const row = cartPage.row(product.name);
        await expect(row.price).toHaveText(product.price);
        await expect(row.quantity).toHaveText('1');
        await expect(row.total).toHaveText(product.price);
      }
    },
  );

  test(
    '[CART-02] quantity chosen on the product page is reflected in the cart total',
    { tag: '@regression' },
    async ({ api, productDetailPage, cartPage }) => {
      const [product] = await firstProducts(api, 1);
      const quantity = 4;

      await productDetailPage.gotoProduct(product!.id);
      await productDetailPage.addToCart(quantity);
      await productDetailPage.cartModal.viewCart();

      const row = cartPage.row(product!.name);
      await expect(row.quantity).toHaveText(String(quantity));
      await expect(row.total).toHaveText(rupees(parsePrice(product!.price) * quantity));
    },
  );

  test(
    '[CART-03] removing the only product empties the cart',
    { tag: '@regression' },
    async ({ api, productsPage, cartPage }) => {
      const [product] = await firstProducts(api, 1);

      await productsPage.goto();
      await productsPage.addToCart(product!.name);
      await productsPage.cartModal.viewCart();
      await expect(cartPage.rows).toHaveCount(1);

      await cartPage.row(product!.name).deleteButton.click();

      await expect(cartPage.emptyCartMessage).toBeVisible();
    },
  );

  test(
    '[CART-04] a new visitor starts with an empty cart',
    { tag: ['@regression', '@edge'] },
    async ({ cartPage }) => {
      await cartPage.goto();

      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.rows).toHaveCount(0);
    },
  );

  test(
    '[CART-05] adding the same product twice increases its quantity',
    { tag: ['@regression', '@edge'] },
    async ({ api, productsPage, cartPage }) => {
      const [product] = await firstProducts(api, 1);

      await productsPage.goto();
      await productsPage.addToCart(product!.name);
      await productsPage.cartModal.continueShopping();
      await productsPage.addToCart(product!.name);
      await productsPage.cartModal.viewCart();

      // One row with quantity 2, not two rows.
      await expect(cartPage.rows).toHaveCount(1);
      const row = cartPage.row(product!.name);
      await expect(row.quantity).toHaveText('2');
      await expect(row.total).toHaveText(rupees(parsePrice(product!.price) * 2));
    },
  );

  test(
    '[CART-06] removing one of two products keeps the other',
    { tag: '@regression' },
    async ({ api, productsPage, cartPage }) => {
      const [first, second] = await firstProducts(api, 2);

      await productsPage.goto();
      await productsPage.addToCart(first!.name);
      await productsPage.cartModal.continueShopping();
      await productsPage.addToCart(second!.name);
      await productsPage.cartModal.viewCart();
      await expect(cartPage.rows).toHaveCount(2);

      await cartPage.row(first!.name).deleteButton.click();

      await expect(cartPage.rows).toHaveCount(1);
      await expect(cartPage.row(second!.name).root).toBeVisible();
    },
  );

  test(
    '[CART-07] a guest cart is kept after logging in',
    { tag: '@regression' },
    async ({ api, apiUser, productsPage, loginPage, cartPage }) => {
      const [product] = await firstProducts(api, 1);

      await productsPage.goto();
      await productsPage.addToCart(product!.name);
      await productsPage.cartModal.continueShopping();

      await loginPage.goto();
      await loginPage.login(apiUser);
      await expect(loginPage.header.loggedInAs).toContainText(apiUser.name);

      await cartPage.goto();
      await expect(cartPage.row(product!.name).root).toBeVisible();
    },
  );

  test(
    '[CART-08] a large quantity is multiplied correctly',
    { tag: ['@regression', '@edge'] },
    async ({ api, productDetailPage, cartPage }) => {
      const [product] = await firstProducts(api, 1);
      const quantity = 25;

      await productDetailPage.gotoProduct(product!.id);
      await productDetailPage.addToCart(quantity);
      await productDetailPage.cartModal.viewCart();

      const row = cartPage.row(product!.name);
      await expect(row.quantity).toHaveText(String(quantity));
      await expect(row.total).toHaveText(rupees(parsePrice(product!.price) * quantity));
    },
  );

  test(
    '[CART-09] "Continue Shopping" closes the confirmation and stays on the page',
    { tag: '@regression' },
    async ({ api, productsPage }) => {
      const [product] = await firstProducts(api, 1);

      await productsPage.goto();
      await productsPage.addToCart(product!.name);
      await expect(productsPage.cartModal.title).toBeVisible();

      await productsPage.cartModal.continueShopping();

      await expect(productsPage.cartModal.root).toBeHidden();
      await expect(productsPage.page).toHaveURL(/\/products$/);
    },
  );
});
