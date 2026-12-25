/**
 * WHAT THIS FILE TESTS
 * The "Contact Us" form (/contact_us): a successful message with a file
 * attachment, the email rules (the only required field on this form), and
 * whether the message is really sent.
 */
import { faker } from '@faker-js/faker';
import { uploadFile } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';
import { recordSubmissions } from '../../src/utils/requestLog';

/** A complete message with a file attachment. */
function buildMessage() {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email({ provider: 'example.com' }),
    subject: 'Automated test message',
    message: faker.lorem.sentences(2),
    attachmentPath: uploadFile,
  };
}

test.describe('Contact us', () => {
  test(
    '[CONTACT-01] contact form with a file attachment is submitted successfully',
    { tag: '@regression' },
    async ({ contactPage }) => {
      await contactPage.goto();
      await contactPage.send(buildMessage());

      await expect(contactPage.successMessage).toBeVisible();
    },
  );

  test(
    '[CONTACT-02] empty email: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ contactPage }) => {
      await contactPage.goto();
      await contactPage.name.fill(faker.person.fullName());
      await contactPage.message.fill('Message without an email address');
      await contactPage.submitButton.click();

      await expect.poll(() => validityFlag(contactPage.email, 'valueMissing')).toBe(true);
      await expect(contactPage.successMessage).toBeHidden();
    },
  );

  test(
    '[CONTACT-03] invalid email: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ contactPage }) => {
      await contactPage.goto();
      await contactPage.email.fill('not-an-email');
      await contactPage.submitButton.click();

      await expect.poll(() => validityFlag(contactPage.email, 'typeMismatch')).toBe(true);
      await expect(contactPage.successMessage).toBeHidden();
    },
  );

  test(
    '[CONTACT-04] the success message appears although the message is never sent',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-016: the form reports success but sends nothing to the shop.',
      },
    },
    async ({ contactPage }) => {
      await contactPage.goto();
      const submissions = recordSubmissions(contactPage.page);

      await contactPage.send(buildMessage());
      await expect(contactPage.successMessage).toBeVisible();

      // Documents current behaviour; a working form would list "POST /contact_us" here.
      expect(submissions).toEqual([]);
    },
  );
});
