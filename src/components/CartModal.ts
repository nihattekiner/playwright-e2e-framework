/**
 * WHAT THIS FILE IS
 * The small "Added!" pop-up that appears after clicking "Add to cart". It has
 * two choices: "Continue Shopping" (close the pop-up) and "View Cart" (go to
 * the cart). Any page that can add products uses this component.
 */
import type { Locator, Page } from '@playwright/test';

/** "Added!" confirmation shown after adding a product to the cart. */
export class CartModal {
  readonly root: Locator;
  readonly title: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(private readonly page: Page) {
    // The Bootstrap modal has no role or test id; its element id is the only stable hook.
    this.root = page.locator('#cartModal');
    this.title = this.root.getByText('Added!');
    this.continueShoppingButton = this.root.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.root.getByRole('link', { name: 'View Cart' });
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  /**
   * Waits for the cart page's `load` event, not just the URL: controls such as
   * "Proceed To Checkout" are `<a>` elements without `href` whose behaviour is
   * attached by JavaScript. Clicking them before the scripts have run does nothing.
   */
  async viewCart(): Promise<void> {
    await this.viewCartLink.click();
    await this.page.waitForURL(/\/view_cart$/, { waitUntil: 'load' });
  }
}
