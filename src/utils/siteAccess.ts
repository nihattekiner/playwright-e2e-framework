/**
 * WHAT THIS FILE IS
 * Recognises the answers the site gives when its bot protection does not let
 * this computer in: an empty HTTP 403, or a page that says "Please wait while
 * your request is being verified...". In both cases no test can run from here.
 */

/** Environment variable that carries the reason from the global setup to the test workers. */
export const SITE_BLOCKED_VARIABLE = 'SITE_BLOCKED_REASON';

/** Text of the verification page. It comes with HTTP 200, so the status alone is not enough. */
const VERIFICATION_TEXT = 'your request is being verified';

/**
 * Says how the site refused a request, or returns `undefined` if it did not.
 * A 403 cannot come from the shop itself: its own errors are HTTP 200 with a
 * `responseCode` in the body (see ApiClient), a real 405, or a 5xx.
 */
export function blockReason(status: number, body: string): string | undefined {
  if (status === 403) {
    return 'HTTP 403';
  }
  if (body.includes(VERIFICATION_TEXT)) {
    return `HTTP ${status} with a browser verification page`;
  }
  return undefined;
}
