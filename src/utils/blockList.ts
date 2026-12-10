/**
 * WHAT THIS FILE IS
 * The list of ad and tracking websites whose requests are blocked during UI
 * tests, and one regular expression that matches all of them.
 */
/**
 * Third-party hosts that serve ads, trackers and the ad-consent dialog.
 * They are irrelevant to the behaviour under test and are the main source of
 * flakiness on automationexercise.com: interstitial ads cover buttons, iframes
 * shift layout, and slow ad scripts delay the load event.
 */
export const BLOCKED_HOSTS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googletagservices.com',
  'adservice.google.com',
  'fundingchoicesmessages.google.com',
  'amazon-adsystem.com',
  'adnxs.com',
  'criteo.com',
  'taboola.com',
] as const;

/** One regex for all hosts, so a single route handler covers them. */
export const BLOCKED_HOSTS_PATTERN = new RegExp(
  `^https?://([^/]+\\.)?(${BLOCKED_HOSTS.map((host) => host.replace(/\./g, '\\.')).join('|')})(/|$)`,
);
