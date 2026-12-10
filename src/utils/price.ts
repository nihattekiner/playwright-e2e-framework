/**
 * WHAT THIS FILE IS
 * Turns a price shown on the site, such as "Rs. 1,500", into a number (1500)
 * so tests can calculate totals.
 */
/** Converts a displayed price such as "Rs. 1,500" to a number (1500). */
export function parsePrice(text: string): number {
  const digits = text.replace(/[^\d]/g, '');
  if (digits === '') {
    throw new Error(`Cannot parse price from "${text}"`);
  }
  return Number(digits);
}
