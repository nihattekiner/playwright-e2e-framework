/**
 * WHAT THIS FILE IS
 * Page object for a single product page (/product_details/{id}): name,
 * category, price, availability, condition, brand, quantity box,
 * "Add to cart" button and the "Write Your Review" form.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /product_details/:id */
export class ProductDetailPage extends BasePage {
  protected path = '/product_details/1';

  readonly info: Locator;
  readonly name: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantity: Locator;
  readonly addToCartButton: Locator;
  readonly reviewName: Locator;
  readonly reviewEmail: Locator;
  readonly reviewText: Locator;
  readonly reviewSubmit: Locator;
  readonly reviewThanks: Locator;

  constructor(page: Page) {
    super(page);
    this.info = page.locator('.product-information');
    this.name = this.info.getByRole('heading', { level: 2 });
    this.category = this.info.getByText(/^Category:/);
    this.price = this.info.getByText(/^Rs\. \d+/);
    this.availability = this.info.getByText('Availability:');
    this.condition = this.info.getByText('Condition:');
    this.brand = this.info.getByText('Brand:');
    this.quantity = this.info.getByRole('spinbutton');
    this.addToCartButton = this.info.getByRole('button', { name: 'Add to cart' });

    // "Write Your Review" form below the product. exact: true keeps "Email Address"
    // from also matching the footer's "Your email address" placeholder.
    const review = page.locator('#review-form');
    this.reviewName = review.getByPlaceholder('Your Name', { exact: true });
    this.reviewEmail = review.getByPlaceholder('Email Address', { exact: true });
    this.reviewText = review.getByPlaceholder('Add Review Here!', { exact: true });
    this.reviewSubmit = review.getByRole('button', { name: 'Submit' });
    this.reviewThanks = page.getByText('Thank you for your review.');
  }

  async gotoProduct(id: number): Promise<void> {
    this.path = `/product_details/${id}`;
    await this.goto();
  }

  async writeReview(name: string, email: string, text: string): Promise<void> {
    await this.reviewName.fill(name);
    await this.reviewEmail.fill(email);
    await this.reviewText.fill(text);
    await this.reviewSubmit.click();
  }

  async addToCart(quantity = 1): Promise<void> {
    await this.quantity.fill(String(quantity));
    await this.addToCartWith(() => this.addToCartButton.click());
  }

  /**
   * Clicks "Add to cart" once with this exact text in the quantity box and
   * returns the HTTP status of the answer. Unlike `addToCart` it does not retry
   * and does not expect the pop-up: it is for quantities the shop should refuse.
   */
  async submitQuantity(text: string): Promise<number> {
    await this.quantity.fill(text);
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/add_to_cart/')),
      this.addToCartButton.click(),
    ]);
    return response.status();
  }
}
