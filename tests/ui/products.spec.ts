/**
 * WHAT THIS FILE TESTS
 * Browsing products on /products and /product_details/{id}: the product list,
 * product details, search, category and brand filters, and product reviews.
 *
 * Most tests compare what the page shows with what the API returns, so the
 * expected values are never hard-coded twice. Search terms, categories and
 * brands come from files in src/data.
 */
import { faker } from '@faker-js/faker';
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema, type Product } from '../../src/api/schemas';
import type { ApiClient } from '../../src/api/ApiClient';
import { catalogFilters } from '../../src/data';
import { expect, test } from '../../src/fixtures';
import { validityFlag } from '../../src/utils/formValidation';
import { recordSubmissions } from '../../src/utils/requestLog';

async function allProducts(api: ApiClient): Promise<Product[]> {
  return expectSchema(ProductsResponseSchema, (await api.getProducts()).body).products;
}

async function searchResults(api: ApiClient, term: string): Promise<Product[]> {
  return expectSchema(ProductsResponseSchema, (await api.searchProduct(term)).body).products;
}

test.describe('Product list and details', () => {
  test(
    '[PROD-01] product list shows every product the API returns',
    { tag: '@regression' },
    async ({ api, productsPage }) => {
      const products = await allProducts(api);

      await productsPage.goto();

      await expect(productsPage.gridTitle('All Products')).toBeVisible();
      await expect(productsPage.productCards).toHaveCount(products.length);
    },
  );

  test(
    '[PROD-02] product detail page shows the same data as the API',
    { tag: ['@smoke', '@regression'] },
    async ({ api, productsPage, productDetailPage }) => {
      const product = (await allProducts(api))[0]!;

      await productsPage.goto();
      await productsPage.openProduct(product.name);

      await expect(productDetailPage.page).toHaveURL(new RegExp(`/product_details/${product.id}$`));
      await expect(productDetailPage.name).toHaveText(product.name);
      await expect(productDetailPage.price).toHaveText(product.price);
      await expect(productDetailPage.category).toContainText(product.category.category);
      await expect(productDetailPage.availability).toBeVisible();
      await expect(productDetailPage.condition).toBeVisible();
      await expect(productDetailPage.info).toContainText(`Brand: ${product.brand}`);
    },
  );
});

test.describe('Search', () => {
  test(
    '[SEARCH-01] search shows the same number of results as the search API',
    { tag: '@regression' },
    async ({ api, productsPage }) => {
      const term = 'top';
      const expected = await searchResults(api, term);

      await productsPage.goto();
      await productsPage.search(term);

      await expect(productsPage.gridTitle('Searched Products')).toBeVisible();
      await expect(productsPage.productCards).toHaveCount(expected.length);
    },
  );

  test(
    '[SEARCH-02] search with no matches shows an empty result list',
    { tag: ['@regression', '@negative'] },
    async ({ productsPage }) => {
      await productsPage.goto();
      await productsPage.search('zzqqxx-no-such-product');

      await expect(productsPage.gridTitle('Searched Products')).toBeVisible();
      await expect(productsPage.productCards).toHaveCount(0);
    },
  );

  test(
    '[SEARCH-03] search ignores letter case',
    { tag: ['@regression', '@edge'] },
    async ({ api, productsPage }) => {
      const lowerCaseResults = await searchResults(api, 'top');

      await productsPage.goto();
      await productsPage.search('TOP');

      await expect(productsPage.productCards).toHaveCount(lowerCaseResults.length);
    },
  );

  test(
    '[SEARCH-04] empty search shows the full product list',
    { tag: ['@regression', '@edge'] },
    async ({ api, productsPage }) => {
      const products = await allProducts(api);

      await productsPage.goto();
      await productsPage.search('');

      await expect(productsPage.gridTitle('All Products')).toBeVisible();
      await expect(productsPage.productCards).toHaveCount(products.length);
    },
  );

  test(
    '[SEARCH-05] a script in the search term is not executed',
    { tag: ['@regression', '@edge', '@security'] },
    async ({ productsPage }) => {
      // If the page injected the term as HTML, the script would open an alert dialog.
      const dialogs: string[] = [];
      productsPage.page.on('dialog', (dialog) => {
        dialogs.push(dialog.message());
        void dialog.dismiss();
      });

      await productsPage.goto();
      await productsPage.search('<script>alert("xss")</script>');

      await expect(productsPage.gridTitle('Searched Products')).toBeVisible();
      expect(dialogs, 'no alert dialog was opened').toEqual([]);
    },
  );
});

test.describe('Category filter', () => {
  // Data-driven: one test per entry in src/data/catalog-filters.json.
  for (const { top, sub, heading } of catalogFilters.categories) {
    test(
      `[CATEGORY] ${top} > ${sub} shows only that category`,
      { tag: '@regression' },
      async ({ productsPage }) => {
        await productsPage.goto();
        await productsPage.sidebar.openCategory(top, sub);

        await expect(productsPage.page).toHaveURL(/\/category_products\/\d+$/);
        await expect(productsPage.gridTitle(heading)).toBeVisible();
        await expect(productsPage.productCards.first()).toBeVisible();
      },
    );
  }
});

test.describe('Brand filter', () => {
  // Data-driven: one test per brand in src/data/catalog-filters.json.
  for (const brand of catalogFilters.brands) {
    test(
      `[BRAND] ${brand}: page, sidebar count and API agree`,
      { tag: '@regression' },
      async ({ api, productsPage }) => {
        const expectedCount = (await allProducts(api)).filter((p) => p.brand === brand).length;

        await productsPage.goto();
        // The sidebar shows the count next to the brand name, e.g. "(6) Polo".
        await expect(productsPage.sidebar.brandLink(brand)).toContainText(`(${expectedCount})`);
        await productsPage.sidebar.openBrand(brand);

        await expect(productsPage.gridTitle(`Brand - ${brand} Products`)).toBeVisible();
        await expect(productsPage.productCards).toHaveCount(expectedCount);
      },
    );
  }
});

test.describe('Product review', () => {
  test(
    '[REVIEW-01] visitor can submit a product review',
    { tag: '@regression' },
    async ({ productDetailPage }) => {
      await productDetailPage.gotoProduct(1);
      await productDetailPage.writeReview(
        faker.person.fullName(),
        faker.internet.email({ provider: 'example.com' }),
        faker.lorem.sentence(),
      );

      await expect(productDetailPage.reviewThanks).toBeVisible();
    },
  );

  test(
    '[REVIEW-02] empty review text: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ productDetailPage }) => {
      await productDetailPage.gotoProduct(1);
      await productDetailPage.writeReview(
        faker.person.fullName(),
        faker.internet.email({ provider: 'example.com' }),
        '',
      );

      await expect
        .poll(() => validityFlag(productDetailPage.reviewText, 'valueMissing'))
        .toBe(true);
      await expect(productDetailPage.reviewThanks).toBeHidden();
    },
  );

  test(
    '[REVIEW-03] invalid email in a review: the browser blocks the form',
    { tag: ['@regression', '@negative'] },
    async ({ productDetailPage }) => {
      await productDetailPage.gotoProduct(1);
      await productDetailPage.writeReview(faker.person.fullName(), 'not-an-email', 'Nice product');

      await expect
        .poll(() => validityFlag(productDetailPage.reviewEmail, 'typeMismatch'))
        .toBe(true);
      await expect(productDetailPage.reviewThanks).toBeHidden();
    },
  );

  test(
    '[REVIEW-04] the thank-you message appears although the review is never sent',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-016: the form reports success but sends nothing to the shop.',
      },
    },
    async ({ productDetailPage }) => {
      await productDetailPage.gotoProduct(1);
      const submissions = recordSubmissions(productDetailPage.page);

      await productDetailPage.writeReview(
        faker.person.fullName(),
        faker.internet.email({ provider: 'example.com' }),
        faker.lorem.sentence(),
      );
      await expect(productDetailPage.reviewThanks).toBeVisible();
      // The message disappears after 2 seconds; by then a request would have started.
      await expect(productDetailPage.reviewThanks).toBeHidden();

      // Documents current behaviour; a working form would list one request here.
      expect(submissions).toEqual([]);
    },
  );
});
