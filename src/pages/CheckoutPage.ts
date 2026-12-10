/**
 * WHAT THIS FILE IS
 * Page object for the checkout page (/checkout): the delivery and billing
 * addresses, the order summary with its total amount, the comment box and the
 * "Place Order" button.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /checkout: address review, order review and comment. */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout';

  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly orderRows: Locator;
  readonly comment: Locator;
  readonly placeOrderLink: Locator;
  readonly totalAmount: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.comment = page.locator('#ordermsg').getByRole('textbox');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
    // Last row of the order table: "Total Amount   Rs. 1400".
    this.totalAmount = page
      .locator('#cart_info tr')
      .filter({ hasText: 'Total Amount' })
      .getByText(/^Rs\. \d+$/);
  }

  async placeOrder(comment: string): Promise<void> {
    await this.comment.fill(comment);
    await this.placeOrderLink.click();
  }
}
