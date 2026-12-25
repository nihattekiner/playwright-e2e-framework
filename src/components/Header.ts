/**
 * WHAT THIS FILE IS
 * The navigation bar at the top of every page: Home, Products, Cart,
 * Signup / Login, Logout, Delete Account, Test Cases, Contact us, and the
 * "Logged in as ..." text that appears after login.
 */
import type { Locator, Page } from '@playwright/test';

/** Top navigation bar, present on every page. */
export class Header {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly testCasesLink: Locator;
  readonly contactUsLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInAs: Locator;

  constructor(page: Page) {
    // #header is the only hook for the nav container; scoping keeps link names
    // unambiguous (e.g. "Cart" also appears in product cards and modals).
    this.root = page.locator('#header');
    this.homeLink = this.root.getByRole('link', { name: 'Home' });
    this.productsLink = this.root.getByRole('link', { name: 'Products' });
    this.cartLink = this.root.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = this.root.getByRole('link', { name: 'Signup / Login' });
    this.testCasesLink = this.root.getByRole('link', { name: 'Test Cases' });
    this.contactUsLink = this.root.getByRole('link', { name: 'Contact us' });
    this.logoutLink = this.root.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = this.root.getByRole('link', { name: 'Delete Account' });
    this.loggedInAs = this.root.getByText(/Logged in as/);
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }
}
