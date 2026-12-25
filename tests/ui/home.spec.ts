/**
 * WHAT THIS FILE TESTS
 * The home page (/): the menu link to the "Test Cases" page, scrolling down and
 * back up, whether "Recommended items" shows the products of the catalogue, and
 * how the main stylesheet loads its fonts.
 */
import { expectSchema } from '../../src/api/assertions';
import { ProductsResponseSchema } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';

/** The site publishes 26 scenarios; tests/TEST_CATALOG.md maps each one to a test in this repository. */
const PUBLISHED_SCENARIOS = 26;

test.describe('Home page', () => {
  test(
    '[HOME-01] the menu opens the Test Cases page with every published scenario',
    { tag: '@regression' },
    async ({ homePage, testCasesPage }) => {
      await homePage.goto();
      await homePage.header.testCasesLink.click();

      await expect(testCasesPage.page).toHaveURL(/\/test_cases$/);
      await expect(testCasesPage.heading).toBeVisible();
      // A new scenario on the site makes this fail: time to update the coverage map.
      await expect(testCasesPage.scenarios).toHaveCount(PUBLISHED_SCENARIOS);
    },
  );

  test(
    '[HOME-02] the arrow button scrolls back to the top',
    { tag: '@regression' },
    async ({ homePage }) => {
      await homePage.goto();
      await homePage.footer.subscriptionHeading.scrollIntoViewIfNeeded();
      await expect(homePage.footer.subscriptionHeading).toBeInViewport();
      await expect(homePage.bannerText).not.toBeInViewport();

      await homePage.scrollUpButton.click();

      await expect(homePage.bannerText).toBeInViewport();
    },
  );

  test(
    '[HOME-03] scrolling up without the arrow shows the banner again',
    { tag: '@regression' },
    async ({ homePage }) => {
      await homePage.goto();
      await homePage.footer.subscriptionHeading.scrollIntoViewIfNeeded();
      await expect(homePage.footer.subscriptionHeading).toBeInViewport();
      await expect(homePage.bannerText).not.toBeInViewport();

      // Far more than the page is tall, so the wheel always reaches the top.
      await homePage.page.mouse.wheel(0, -50_000);

      await expect(homePage.bannerText).toBeInViewport();
    },
  );

  test(
    '[HOME-04] recommended items match the catalogue, except one that shows its price as its name',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-014: product 3 shows "Rs. 1000" where its name should be.',
      },
    },
    async ({ api, homePage }) => {
      const { products } = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);
      const catalogue = new Map(products.map((product) => [product.id, product]));

      await homePage.goto();
      const shown = await homePage.recommendedProducts();

      const wrongPrices = shown.filter(({ id, price }) => price !== catalogue.get(id)?.price);
      const wrongNames = shown.filter(({ id, name }) => name !== catalogue.get(id)?.name);
      expect(wrongPrices).toEqual([]);
      // Documents current behaviour; the list is empty once the defect is fixed.
      expect(wrongNames).toEqual([{ id: 3, name: 'Rs. 1000', price: 'Rs. 1000' }]);
    },
  );

  test(
    '[HOME-05] the main stylesheet asks for its web fonts over plain HTTP',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-008: browsers block the fonts on every page as mixed content.',
      },
    },
    async ({ request }) => {
      const response = await request.get('/static/css/main.css');
      await expect(response).toBeOK();

      // Documents current behaviour; the list is empty once the addresses use HTTPS.
      const insecureImports = (await response.text()).match(/@import url\(http:\/\/[^)]+\)/g);
      expect(insecureImports).toHaveLength(3);
    },
  );
});
