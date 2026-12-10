/**
 * WHAT THIS FILE IS
 * Page object for the "Contact Us" page (/contact_us): name, email, subject,
 * message, file upload, the Submit button and the success message.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  attachmentPath: string;
}

/** /contact_us */
export class ContactPage extends BasePage {
  protected readonly path = '/contact_us';

  readonly name: Locator;
  readonly email: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly attachment: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('name');
    this.email = page.getByTestId('email');
    this.subject = page.getByTestId('subject');
    this.message = page.getByTestId('message');
    // File inputs have no accessible name here; `name` is the only stable attribute.
    this.attachment = page.locator('input[name="upload_file"]');
    this.submitButton = page.getByTestId('submit-button');
    this.successMessage = page
      .locator('#contact-page')
      .getByText('Success! Your details have been submitted successfully.');
  }

  /** Submitting opens a native confirm() dialog; it is accepted once, for this click only. */
  async send(contact: ContactMessage): Promise<void> {
    await this.name.fill(contact.name);
    await this.email.fill(contact.email);
    await this.subject.fill(contact.subject);
    await this.message.fill(contact.message);
    await this.attachment.setInputFiles(contact.attachmentPath);
    this.page.once('dialog', (dialog) => void dialog.accept());
    await this.submitButton.click();
  }
}
