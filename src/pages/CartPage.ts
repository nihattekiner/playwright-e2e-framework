/**
 * WHAT THIS FILE IS
 * Page object for the shopping cart (/view_cart): the product rows (price,
 * quantity, total, delete button), the "Cart is empty!" message, the
 * "Proceed To Checkout" button and the pop-up shown to guests.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CartRow {
  root: Locator;
  price: Locator;
  quantity: Locator;
  total: Locator;
  deleteButton: Locator;
}

/** /view_cart */
export class CartPage extends BasePage {
  protected readonly path = '/view_cart';

  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckout: Locator;
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    // The cart is a plain table without row headers; its id is the only stable hook.
    this.rows = page.locator('#cart_info_table tbody tr');
    this.emptyCartMessage = page.getByText('Cart is empty!');
    // An <a> without href (JavaScript-driven), so it has no link role.
    this.proceedToCheckout = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
    this.registerLoginLink = this.checkoutModal.getByRole('link', { name: 'Register / Login' });
  }

  row(productName: string): CartRow {
    const root = this.rows.filter({ hasText: productName });
    return {
      root,
      price: root.locator('.cart_price'),
      quantity: root.locator('.cart_quantity'),
      total: root.locator('.cart_total'),
      deleteButton: root.locator('.cart_quantity_delete'),
    };
  }
}
