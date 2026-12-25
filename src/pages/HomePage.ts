/**
 * WHAT THIS FILE IS
 * Page object for the home page (/): the banner at the top, the "Recommended
 * items" carousel near the bottom and the arrow button that scrolls back up.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** What one card in "Recommended items" shows. */
export interface RecommendedProduct {
  id: number;
  name: string;
  price: string;
}

/** / */
export class HomePage extends BasePage {
  protected readonly path = '/';

  readonly bannerText: Locator;
  readonly recommendedCards: Locator;
  readonly scrollUpButton: Locator;

  constructor(page: Page) {
    super(page);
    // The banner is a carousel with the same text on every slide; only the
    // current slide is visible.
    this.bannerText = page
      .locator('#slider-carousel')
      .getByText('Full-Fledged practice website for Automation Engineers')
      .filter({ visible: true })
      .first();
    // Product cards have no role or test id; the section's class is the only hook.
    this.recommendedCards = page.locator('.recommended_items .productinfo');
    // Icon-only link added by a script, without an accessible name.
    this.scrollUpButton = page.locator('#scrollUp');
  }

  /** Reads every card, including those on the carousel slide that is not visible now. */
  recommendedProducts(): Promise<RecommendedProduct[]> {
    return this.recommendedCards.evaluateAll((cards) =>
      cards.map((card) => ({
        id: Number(card.querySelector('[data-product-id]')?.getAttribute('data-product-id')),
        name: card.querySelector('p')?.textContent.trim() ?? '',
        price: card.querySelector('h2')?.textContent.trim() ?? '',
      })),
    );
  }

  /**
   * Adds a product from "Recommended items". The carousel changes slides every
   * few seconds; Playwright waits until the product's slide is visible and has
   * stopped moving before it clicks.
   */
  async addRecommendedToCart(productName: string): Promise<void> {
    const button = this.recommendedCards.filter({ hasText: productName }).getByText('Add to cart');
    await this.addToCartWith(() => button.click());
  }
}
