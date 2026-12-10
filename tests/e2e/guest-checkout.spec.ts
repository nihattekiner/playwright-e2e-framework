/**
 * WHAT THIS FILE TESTS
 * [E2E-02] A visitor who is not registered fills the cart first, is asked to
 * register at checkout, creates an account on the spot, and completes the
 * order. The cart must survive the registration.
 *
 * Everything happens in the UI; only the cleanup (deleting the new account)
 * uses the API.
 */
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema } from '../../src/api/schemas';
import { testCard } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import { buildUser } from '../../src/utils/userFactory';

test(
  '[E2E-02] guest registers during checkout and completes the order',
  { tag: ['@e2e', '@regression'] },
  async ({
    api,
    cleanupAccount,
    productsPage,
    cartPage,
    loginPage,
    signupPage,
    checkoutPage,
    paymentPage,
  }) => {
    const product = expectSchema(ProductsResponseSchema, (await api.getProducts()).body)
      .products[0]!;
    const user = buildUser();
    cleanupAccount(user);

    await test.step('add a product to the cart as a guest', async () => {
      await productsPage.goto();
      await productsPage.addToCart(product.name);
      await productsPage.cartModal.viewCart();
      await expect(cartPage.row(product.name).root).toBeVisible();
    });

    await test.step('checkout asks the guest to register', async () => {
      await cartPage.proceedToCheckout.click();
      await expect(cartPage.checkoutModal).toBeVisible();
      await cartPage.registerLoginLink.click();
      await expect(loginPage.signupName).toBeVisible();
    });

    await test.step('register a new account', async () => {
      await loginPage.startSignup(user.name, user.email);
      await signupPage.createAccount(user);
      await expect(signupPage.accountCreated).toBeVisible();
      await signupPage.continueButton.click();
      await expect(signupPage.header.loggedInAs).toContainText(user.name);
    });

    await test.step('the cart still holds the product', async () => {
      await cartPage.goto();
      await expect(cartPage.row(product.name).price).toHaveText(product.price);
    });

    await test.step('check out with the new address and pay', async () => {
      await cartPage.proceedToCheckout.click();
      await expect(checkoutPage.deliveryAddress).toContainText(user.address1);
      await checkoutPage.placeOrder('Guest checkout journey');
      await paymentPage.pay(testCard);
      await expect(paymentPage.orderPlaced).toBeVisible();
    });
  },
);
