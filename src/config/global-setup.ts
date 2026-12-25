/**
 * WHAT THIS FILE IS
 * Runs once, before the first test. It asks the site for one small API answer
 * to find out whether this computer is allowed in. If the site's bot protection
 * refuses it, the reason is stored and every test is skipped with that reason
 * (see src/fixtures/access.fixture.ts) instead of failing one by one.
 */
import { setTimeout as delay } from 'node:timers/promises';
import { request, type APIRequestContext } from '@playwright/test';
import { Endpoint } from '../api/endpoints';
import { blockReason, SITE_BLOCKED_VARIABLE } from '../utils/siteAccess';
import { env } from './env';

/** Pauses before the second and third attempt, so one odd answer does not skip a whole run. */
const PAUSES_MS = [2_000, 5_000];

export default async function globalSetup(): Promise<void> {
  // UI mode can start several runs in one process; an old answer must not decide a new run.
  delete process.env[SITE_BLOCKED_VARIABLE];

  const context = await request.newContext();
  try {
    let reason = await askSite(context);
    for (const pause of PAUSES_MS) {
      if (reason === undefined) {
        return;
      }
      await delay(pause);
      reason = await askSite(context);
    }
    if (reason !== undefined) {
      process.env[SITE_BLOCKED_VARIABLE] = reason;
      announce(reason);
    }
  } finally {
    await context.dispose();
  }
}

/** Returns how the site refused this computer, or `undefined` when it let it in. */
async function askSite(context: APIRequestContext): Promise<string | undefined> {
  try {
    const response = await context.get(`${env.apiUrl}/${Endpoint.brandsList}`);
    return blockReason(response.status(), await response.text());
  } catch {
    // No answer at all (timeout, DNS...) is an outage, not a refusal: the tests run and report it.
    return undefined;
  }
}

/** In GitHub Actions, "::warning" shows the message on the summary page of the run. */
function announce(reason: string): void {
  const prefix = env.CI ? '::warning title=Tests skipped on this machine::' : '\nWARNING: ';
  console.log(
    `${prefix}${env.BASE_URL} does not let this machine in (${reason}). All tests are skipped; nothing was tested.`,
  );
}
