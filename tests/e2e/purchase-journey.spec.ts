import { readFile } from 'node:fs/promises';
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema } from '../../src/api/schemas';
import { testCard } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import { parsePrice } from '../../src/utils/price';

/**
 * WHAT THIS FILE TESTS
 * [E2E-01] The complete journey of an existing customer, from login to invoice.
 *
 * Full customer journey. Account setup and teardown go through the API
 * (apiUser fixture); everything a real customer does goes through the UI.
 */
test(
  '[E2E-01] new user finds a product, buys it and downloads the invoice',
  {
    tag: ['@e2e', '@smoke', '@regression'],
  },
  async ({ api, apiUser, loginPage, productsPage, cartPage, checkoutPage, paymentPage }) => {
    const searchTerm = 'jean';
    const { products } = expectSchema(
      ProductsResponseSchema,
      (await api.searchProduct(searchTerm)).body,
    );
    const product = products[0]!;

    await test.step('log in with the API-created account', async () => {
      await loginPage.goto();
      await loginPage.login(apiUser);
      await expect(loginPage.header.loggedInAs).toContainText(apiUser.name);
    });

    await test.step(`search for "${searchTerm}" and add the first result to the cart`, async () => {
      await productsPage.goto();
      await productsPage.search(searchTerm);
      await expect(productsPage.gridTitle('Searched Products')).toBeVisible();
      await productsPage.addToCart(product.name);
      await productsPage.cartModal.viewCart();
      await expect(cartPage.row(product.name).price).toHaveText(product.price);
    });

    await test.step('check out with the account address', async () => {
      await cartPage.proceedToCheckout.click();
      await expect(checkoutPage.deliveryAddress).toContainText(apiUser.address1);
      await checkoutPage.placeOrder('E2E journey order');
    });

    await test.step('pay with the test card', async () => {
      await paymentPage.pay(testCard);
      await expect(paymentPage.orderPlaced).toBeVisible();
    });

    await test.step('download the invoice and check the amount', async () => {
      const download = await paymentPage.downloadInvoice();
      expect(download.suggestedFilename()).toMatch(/\.txt$/);
      const invoice = await readFile(await download.path(), 'utf-8');
      expect(invoice).toContain(String(parsePrice(product.price)));
    });

    await test.step('log out', async () => {
      await paymentPage.header.logout();
      await expect(loginPage.loginEmail).toBeVisible();
    });
  },
);
