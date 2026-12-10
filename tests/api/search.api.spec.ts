/**
 * WHAT THIS FILE TESTS
 * POST /api/searchProduct with the form parameter `search_product`:
 * data-driven searches, a missing parameter, no matches, letter case and an
 * empty search term.
 */
import { expectApiMessage, expectResponseCode, expectSchema } from '../../src/api/assertions';
import { ApiMessage, ResponseCode } from '../../src/api/endpoints';
import { ProductsResponseSchema } from '../../src/api/schemas';
import { searchTerms } from '../../src/data';
import { expect, test } from '../../src/fixtures/api.fixture';

test.describe('Search Product API', { tag: '@api' }, () => {
  // Data-driven: one test per entry in src/data/search-terms.json.
  for (const { term, description } of searchTerms) {
    test(
      `[API-SEARCH] "${term}" (${description}) returns matching products`,
      { tag: '@regression' },
      async ({ api }) => {
        const result = await api.searchProduct(term);

        expectResponseCode(result, ResponseCode.OK);
        const { products } = expectSchema(ProductsResponseSchema, result.body);
        expect(products.length).toBeGreaterThan(0);
        const matchesTerm = (text: string) => text.toLowerCase().includes(term.toLowerCase());
        expect(
          products.some((p) => matchesTerm(p.name) || matchesTerm(p.category.category)),
          `at least one result mentions "${term}"`,
        ).toBe(true);
      },
    );
  }

  test(
    '[API-SEARCH-01] missing search_product parameter returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.searchProduct(undefined);

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.searchParamMissing);
    },
  );

  test(
    '[API-SEARCH-02] a term with no matches returns an empty list',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.searchProduct('zzqqxx-no-such-product');

      expectResponseCode(result, ResponseCode.OK);
      const { products } = expectSchema(ProductsResponseSchema, result.body);
      expect(products).toEqual([]);
    },
  );

  test(
    '[API-SEARCH-03] search ignores letter case',
    { tag: ['@regression', '@edge'] },
    async ({ api }) => {
      const lower = expectSchema(ProductsResponseSchema, (await api.searchProduct('top')).body);
      const upper = expectSchema(ProductsResponseSchema, (await api.searchProduct('TOP')).body);

      expect(upper.products.map((p) => p.id)).toEqual(lower.products.map((p) => p.id));
    },
  );

  test(
    '[API-SEARCH-04] an empty search term returns the whole catalogue',
    { tag: ['@regression', '@edge'] },
    async ({ api }) => {
      const all = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);
      const result = await api.searchProduct('');

      expectResponseCode(result, ResponseCode.OK);
      const { products } = expectSchema(ProductsResponseSchema, result.body);
      expect(products).toHaveLength(all.products.length);
    },
  );
});
