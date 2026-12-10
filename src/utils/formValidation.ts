/**
 * WHAT THIS FILE IS
 * Helpers for reading the browser's built-in form validation.
 *
 * Many forms on the site use HTML attributes such as `required` or
 * `type="email"`. When such a field is empty or wrong, the BROWSER blocks the
 * form and shows a small tooltip ("Please fill out this field."). No request
 * reaches the server, so there is no error text on the page to assert on.
 * What we can check is the field's ValidityState, which these helpers read.
 */
import type { Locator } from '@playwright/test';

/**
 * - valueMissing: a `required` field is empty.
 * - typeMismatch: the value does not fit the input type (e.g. "abc" in an email field).
 */
export type ValidityFlag = 'valueMissing' | 'typeMismatch';

/**
 * Returns true when the given validity flag is set on the field.
 * Use it with expect.poll so the check retries like a web-first assertion:
 *
 *   await expect.poll(() => validityFlag(loginPage.loginEmail, 'valueMissing')).toBe(true);
 */
export function validityFlag(field: Locator, flag: ValidityFlag): Promise<boolean> {
  return field.evaluate((element, name) => (element as HTMLInputElement).validity[name], flag);
}
