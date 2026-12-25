/**
 * WHAT THIS FILE TESTS
 * The checkout page (/checkout): who may check out, which addresses are shown,
 * whether the order total is calculated correctly, and its missing stylesheet.
 * Paying for the order is covered in payment.spec.ts.
 */
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema } from '../../src/api/schemas';
import { testCard, type UserAccount } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import { parsePrice } from '../../src/utils/price';

const PRODUCT = 'Blue Top';

/** The address lines the site prints for a user, in the user's own data. */
function addressValues(user: UserAccount): string[] {
  return [
    `${user.firstname} ${user.lastname}`,
    user.address1,
    user.city,
    user.country,
    user.mobile_number,
  ];
}

test.describe('Checkout', () => {
  test(
    '[CHECKOUT-01] logged-in user sees their address and can place an order',
    { tag: '@regression' },
    async ({ loggedInUser, productsPage, cartPage, checkoutPage, paymentPage }) => {
      await productsPage.goto();
      await productsPage.addToCart(PRODUCT);
      await productsPage.cartModal.viewCart();
      await cartPage.proceedToCheckout.click();

      await expect(checkoutPage.page).toHaveURL(/\/checkout$/);
      for (const value of addressValues(loggedInUser)) {
        await expect(checkoutPage.deliveryAddress).toContainText(value);
      }
      await expect(checkoutPage.orderRows).toHaveCount(1);

      await checkoutPage.placeOrder('Automated order, please ignore.');
      await paymentPage.pay(testCard);

      await expect(paymentPage.orderPlaced).toBeVisible();
      await expect(paymentPage.confirmationMessage).toBeVisible();
    },
  );

  test(
    '[CHECKOUT-02] guest user is asked to register or log in before checkout',
    { tag: ['@regression', '@negative'] },
    async ({ productsPage, cartPage }) => {
      await productsPage.goto();
      await productsPage.addToCart(PRODUCT);
      await productsPage.cartModal.viewCart();
      await cartPage.proceedToCheckout.click();

      await expect(cartPage.checkoutModal).toBeVisible();
      await expect(cartPage.registerLoginLink).toBeVisible();
    },
  );

  test(
    '[CHECKOUT-03] billing address is the same as the delivery address',
    { tag: '@regression' },
    async ({ loggedInUser, productsPage, cartPage, checkoutPage }) => {
      await productsPage.goto();
      await productsPage.addToCart(PRODUCT);
      await productsPage.cartModal.viewCart();
      await cartPage.proceedToCheckout.click();

      for (const value of addressValues(loggedInUser)) {
        await expect(checkoutPage.billingAddress).toContainText(value);
      }
    },
  );

  test(
    '[CHECKOUT-04] total amount is the sum of all line totals',
    { tag: ['@regression', '@edge'] },
    async ({ api, loggedInUser, productsPage, cartPage, checkoutPage }) => {
      const { products } = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);
      const [first, second] = products;
      // First product twice, second product once.
      const expectedTotal = parsePrice(first!.price) * 2 + parsePrice(second!.price);

      await productsPage.goto();
      await productsPage.addToCart(first!.name);
      await productsPage.cartModal.continueShopping();
      await productsPage.addToCart(first!.name);
      await productsPage.cartModal.continueShopping();
      await productsPage.addToCart(second!.name);
      await productsPage.cartModal.viewCart();
      await cartPage.proceedToCheckout.click();

      await expect(checkoutPage.header.loggedInAs).toContainText(loggedInUser.name);
      await expect(checkoutPage.orderRows).toHaveCount(2);
      await expect(checkoutPage.totalAmount).toHaveText(`Rs. ${expectedTotal}`);
    },
  );

  test(
    '[CHECKOUT-05] a guest can open checkout and payment by address, with an empty cart',
    {
      tag: ['@regression', '@edge', '@security'],
      annotation: {
        type: 'issue',
        description: 'BUG-012: only the "Proceed To Checkout" button checks the login.',
      },
    },
    async ({ checkoutPage, paymentPage }) => {
      await checkoutPage.goto();

      // Documents current behaviour; a real shop would send the visitor to login or to the cart.
      await expect(checkoutPage.page).toHaveURL(/\/checkout$/);
      await expect(checkoutPage.header.signupLoginLink).toBeVisible();
      await expect(checkoutPage.orderRows).toHaveCount(0);
      await expect(checkoutPage.totalAmount).toHaveText('Rs. 0');

      await checkoutPage.placeOrderLink.click();

      await expect(paymentPage.payButton).toBeVisible();
    },
  );

  test(
    '[CHECKOUT-06] the checkout page asks for a stylesheet that does not exist',
    {
      tag: ['@regression', '@edge'],
      annotation: { type: 'issue', description: 'BUG-009: cart_checkout.css returns 404.' },
    },
    async ({ checkoutPage, request }) => {
      // Waits for the request, not the response: the browser refuses an HTML page as a
      // stylesheet, so the answer never reaches the page. The time covers retries in goto().
      const stylesheet = checkoutPage.page.waitForRequest(/\/cart_checkout\.css/, {
        timeout: 45_000,
      });

      await checkoutPage.goto();
      const response = await request.get((await stylesheet).url());

      // Documents current behaviour; the page is shown without its own styles.
      expect(response.status()).toBe(404);
    },
  );
});
