/**
 * WHAT THIS FILE IS
 * Page object for /delete_account, the page shown after a logged-in user clicks
 * "Delete Account" in the header. It confirms with "Account Deleted!".
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DeleteAccountPage extends BasePage {
  protected readonly path = '/delete_account';

  readonly accountDeleted: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.accountDeleted = page.getByTestId('account-deleted');
    this.continueButton = page.getByTestId('continue-button');
  }
}
