/**
 * WHAT THIS FILE IS
 * The bottom part of every page, which holds the newsletter "Subscription"
 * box (an email field and an arrow button).
 */
import type { Locator, Page } from '@playwright/test';

/** Page footer with the newsletter subscription form. */
export class Footer {
  readonly subscriptionHeading: Locator;
  readonly subscriptionEmail: Locator;
  readonly subscribeButton: Locator;
  readonly subscribeSuccess: Locator;

  constructor(page: Page) {
    this.subscriptionHeading = page.getByRole('heading', { name: 'Subscription', exact: true });
    this.subscriptionEmail = page.getByPlaceholder('Your email address');
    // Icon-only button with no accessible name or test id: the element id is the only hook.
    this.subscribeButton = page.locator('#subscribe');
    this.subscribeSuccess = page.getByText('You have been successfully subscribed!');
  }

  async subscribe(email: string): Promise<void> {
    await this.subscriptionEmail.scrollIntoViewIfNeeded();
    await this.subscriptionEmail.fill(email);
    await this.subscribeButton.click();
  }
}
