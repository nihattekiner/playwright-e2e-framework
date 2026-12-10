/**
 * WHAT THIS FILE IS
 * Page object for the product list (/products): the product cards, the search
 * box, the grid heading ("All Products", "Searched Products", ...) and the
 * category/brand sidebar.
 */
import type { Locator, Page } from '@playwright/test';
import { CategorySidebar } from '../components/CategorySidebar';
import { BasePage } from './BasePage';

/** /products: product grid, search box and category/brand sidebar. */
export class ProductsPage extends BasePage {
  protected readonly path = '/products';

  readonly sidebar: CategorySidebar;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = new CategorySidebar(page);
    this.searchInput = page.getByPlaceholder('Search Product');
    // Icon-only button without an accessible name or test id.
    this.searchButton = page.locator('#submit_search');
    // Product cards have no semantic role; the wrapper class is the stable unit.
    this.productCards = page.locator('.features_items .product-image-wrapper');
  }

  /** Grid heading, e.g. "All Products", "Searched Products", "Women - Dress Products". */
  gridTitle(text: string): Locator {
    return this.page.getByRole('heading', { name: text, exact: true });
  }

  card(productName: string): Locator {
    return this.productCards.filter({ hasText: productName }).first();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  /**
   * Clicks the always-visible "Add to cart" control of a card. Each card also has a
   * hover overlay with a duplicate; scoping to `.productinfo` avoids it.
   *
   * The control is an `<a>` without `href`, which has no `link` role in the
   * accessibility tree (it is exposed as `generic`), so getByRole('link') can
   * never match it. getByText is the most user-facing locator available.
   */
  async addToCart(productName: string): Promise<void> {
    const button = this.card(productName).locator('.productinfo').getByText('Add to cart');
    await this.addToCartWith(() => button.click());
  }

  async openProduct(productName: string): Promise<void> {
    await this.card(productName).getByRole('link', { name: 'View Product' }).click();
  }
}
