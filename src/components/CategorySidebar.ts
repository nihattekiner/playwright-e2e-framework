/**
 * WHAT THIS FILE IS
 * The left-hand menu on the product pages: the "Category" accordion
 * (Women / Men / Kids and their sub-categories) and the "Brands" list.
 */
import type { Locator, Page } from '@playwright/test';

export type TopCategory = 'Women' | 'Men' | 'Kids';

/** Left sidebar with the category accordion and the brand list. */
export class CategorySidebar {
  readonly categories: Locator;
  readonly brands: Locator;

  constructor(private readonly page: Page) {
    // Container hooks only: the links inside are located by role and name.
    this.categories = page.locator('#accordian');
    this.brands = page.locator('.brands_products');
  }

  async openCategory(top: TopCategory, sub: string): Promise<void> {
    await this.categories.getByRole('link', { name: wholeWord(top) }).click();
    // Each accordion panel's id matches its top-level category name.
    await this.page
      .locator(`#${top}`)
      .getByRole('link', { name: wholeWord(sub) })
      .click();
  }

  /** The brand's link, e.g. "(6) Polo"; the number is the product count shown in the sidebar. */
  brandLink(brand: string): Locator {
    return this.brands.getByRole('link', { name: brand });
  }

  async openBrand(brand: string): Promise<void> {
    await this.brandLink(brand).click();
  }
}

/**
 * Matches a link whose name ends with the given words as whole words.
 * A plain `name: 'Men'` is a substring match and also hits "Women"; an exact
 * match is not possible either, because each name starts with an icon glyph.
 */
function wholeWord(text: string): RegExp {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s)${escaped}\\s*$`);
}
