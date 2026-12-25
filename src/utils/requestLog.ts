/**
 * WHAT THIS FILE IS
 * Records the form data a page sends to the shop, so a test can check that a
 * "success" message is true: that something really left the browser.
 */
import type { Page } from '@playwright/test';
import { env } from '../config/env';

/**
 * Starts recording and returns a list that fills up while the test runs, for
 * example ["POST /login"]. Only requests that can carry a form (anything but
 * GET) and go to the shop itself are listed; Cloudflare's own measurements
 * (/cdn-cgi/...) are not part of the shop.
 */
export function recordSubmissions(page: Page): readonly string[] {
  const submissions: string[] = [];
  const siteHost = new URL(env.BASE_URL).host;
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (
      request.method() !== 'GET' &&
      url.host === siteHost &&
      !url.pathname.startsWith('/cdn-cgi/')
    ) {
      submissions.push(`${request.method()} ${url.pathname}`);
    }
  });
  return submissions;
}
