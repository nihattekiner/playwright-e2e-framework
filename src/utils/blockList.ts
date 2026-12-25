/**
 * WHAT THIS FILE IS
 * The requests that UI tests do not send: ad and tracking websites (blocked)
 * and the shop's product pictures (answered with a local placeholder).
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

/** Address of a product picture. Every picture is produced by the shop's application server. */
export const PRODUCT_PICTURE_PATTERN = /\/get_product_picture\/\d+/;

/** Shown instead of a product picture. It has a size, so the page keeps its layout. */
export const PICTURE_PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250">
  <rect width="250" height="250" fill="#f0f0e9"/>
  <text x="125" y="130" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#8a8a8a">picture not loaded in tests</text>
</svg>`;
