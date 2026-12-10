/**
 * WHAT THIS FILE TESTS
 * The payment page (/payment) that follows "Place Order", and what happens
 * after paying: required card fields, the emptied cart, and the missing
 * server-side card validation (BUG-006).
 *
 * The site's payment form is a dummy: no money is involved and any test
 * card number works.
 */
import { invalidCard, testCard } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import type { CartPage } from '../../src/pages/CartPage';
import type { CheckoutPage } from '../../src/pages/CheckoutPage';
import type { ProductsPage } from '../../src/pages/ProductsPage';
import { validityFlag } from '../../src/utils/formValidation';

const PRODUCT = 'Blue Top';

/** Puts one product in the cart and walks to the payment page. */
async function goToPayment(
  productsPage: ProductsPage,
  cartPage: CartPage,
  checkoutPage: CheckoutPage,
): Promise<void> {
  await productsPage.goto();
  await productsPage.addToCart(PRODUCT);
  await productsPage.cartModal.viewCart();
  await cartPage.proceedToCheckout.click();
  await checkoutPage.placeOrder('Automated order, please ignore.');
}

test.describe('Payment', () => {
  test(
    '[PAYMENT-01] every card field is required; an empty form is blocked',
    { tag: ['@regression', '@negative'] },
    async ({ loggedInUser, productsPage, cartPage, checkoutPage, paymentPage }) => {
      await goToPayment(productsPage, cartPage, checkoutPage);
      await expect(paymentPage.header.loggedInAs).toContainText(loggedInUser.name);

      for (const field of [
        paymentPage.nameOnCard,
        paymentPage.cardNumber,
        paymentPage.cvc,
        paymentPage.expiryMonth,
        paymentPage.expiryYear,
      ]) {
        await expect(field).toHaveAttribute('required');
      }

      await paymentPage.payButton.click();

      await expect.poll(() => validityFlag(paymentPage.nameOnCard, 'valueMissing')).toBe(true);
      await expect(paymentPage.page).toHaveURL(/\/payment$/);
      await expect(paymentPage.orderPlaced).toBeHidden();
    },
  );

  test(
    '[PAYMENT-02] cart is empty after a successful order',
    { tag: '@regression' },
    async ({ loggedInUser, productsPage, cartPage, checkoutPage, paymentPage }) => {
      await goToPayment(productsPage, cartPage, checkoutPage);
      await paymentPage.pay(testCard);
      await expect(paymentPage.orderPlaced).toBeVisible();

      await paymentPage.header.openCart();

      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.header.loggedInAs).toContainText(loggedInUser.name);
    },
  );

  test(
    '[PAYMENT-03] invalid card data is accepted (no card validation)',
    {
      tag: ['@regression', '@edge', '@security'],
      annotation: {
        type: 'issue',
        description:
          'BUG-006: letters as card number, expiry month 13 and an expired year are accepted.',
      },
    },
    async ({ loggedInUser, productsPage, cartPage, checkoutPage, paymentPage }) => {
      await goToPayment(productsPage, cartPage, checkoutPage);
      await expect(paymentPage.header.loggedInAs).toContainText(loggedInUser.name);

      await paymentPage.pay(invalidCard);

      // Documents current behaviour. If the site starts validating cards,
      // this test fails and BUG-006 can be closed.
      await expect(paymentPage.orderPlaced).toBeVisible();
    },
  );
});
