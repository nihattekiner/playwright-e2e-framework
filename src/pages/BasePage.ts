/**
 * WHAT THIS FILE IS
 * The parent class of every page object. It holds what all pages share: the
 * header, the footer, the "Added!" pop-up, and the `goto()` method that opens
 * the page (and retries when the site answers with a server error).
 */
import { expect, type Page } from '@playwright/test';
import { CartModal } from '../components/CartModal';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';

/**
 * Shared behaviour for every page object: navigation by path and access to
 * components that exist on all pages. Page objects expose locators and
 * intent-level actions; assertions stay in the specs.
 */
export abstract class BasePage {
  readonly header: Header;
  readonly footer: Footer;
  readonly cartModal: CartModal;

  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.footer = new Footer(page);
    this.cartModal = new CartModal(page);
  }

  /**
   * Waits for the `load` event, i.e. until the page's own scripts have run.
   * Several controls on this site (search button, category accordion,
   * "Proceed To Checkout") only work once jQuery/Bootstrap have attached their
   * handlers; a click before that does nothing. Ad scripts, which used to make
   * `load` slow, are blocked by the network fixture.
   *
   * The public site sheds load with an HTTP 503 "queue full" page. A 5xx is an
   * infrastructure condition, not the behaviour under test, so navigation is
   * retried with back-off via expect.toPass. If the site stays down, the test
   * fails here with a clear message instead of a confusing locator timeout later.
   */
  async goto(): Promise<void> {
    await expect(async () => {
      const response = await this.page.goto(this.path, { waitUntil: 'load' });
      expect(response?.status() ?? 200, `GET ${this.path} returned a server error`).toBeLessThan(
        500,
      );
    }).toPass({ intervals: [2_000, 5_000, 10_000], timeout: 40_000 });
  }
}
