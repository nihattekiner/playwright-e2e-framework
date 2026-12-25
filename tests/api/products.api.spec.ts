/**
 * WHAT THIS FILE TESTS
 * GET /api/productsList and GET /api/brandsList: the response shape (zod
 * schemas), the consistency of the catalogue data and the content type.
 * Unsupported HTTP methods are covered in method-not-allowed.api.spec.ts.
 */
import { expectResponseCode, expectSchema } from '../../src/api/assertions';
import { ResponseCode } from '../../src/api/endpoints';
import { BrandsResponseSchema, ProductsResponseSchema } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures/api.fixture';
import { parsePrice } from '../../src/utils/price';

test.describe('Products API', { tag: '@api' }, () => {
  test(
    '[API-PROD-01] productsList returns a valid, non-empty product catalogue',
    { tag: ['@smoke', '@regression'] },
    async ({ api }) => {
      const result = await api.getProducts();

      expectResponseCode(result, ResponseCode.OK);
      const { products } = expectSchema(ProductsResponseSchema, result.body);
      expect(products.length).toBeGreaterThan(0);
      expect(new Set(products.map((p) => p.id)).size, 'product ids are unique').toBe(
        products.length,
      );
    },
  );

  test(
    '[API-PROD-02] every product has a positive price and a known audience',
    { tag: ['@regression', '@edge'] },
    async ({ api }) => {
      const { products } = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);

      for (const product of products) {
        expect(parsePrice(product.price), `${product.name} price`).toBeGreaterThan(0);
        expect(['Women', 'Men', 'Kids'], `${product.name} audience`).toContain(
          product.category.usertype.usertype,
        );
      }
    },
  );

  test(
    '[API-PROD-03] brandsList returns a valid brand list',
    { tag: ['@smoke', '@regression'] },
    async ({ api }) => {
      const result = await api.getBrands();

      expectResponseCode(result, ResponseCode.OK);
      const { brands } = expectSchema(BrandsResponseSchema, result.body);
      expect(brands.map((b) => b.brand)).toContain('Polo');
    },
  );

  test(
    '[API-PROD-04] every brand in brandsList is used by at least one product',
    { tag: ['@regression', '@edge'] },
    async ({ api }) => {
      const { brands } = expectSchema(BrandsResponseSchema, (await api.getBrands()).body);
      const { products } = expectSchema(ProductsResponseSchema, (await api.getProducts()).body);
      const productBrands = new Set(products.map((p) => p.brand));

      for (const { brand } of brands) {
        expect(productBrands, `brand "${brand}"`).toContain(brand);
      }
    },
  );

  test(
    '[API-PROD-05] JSON is served with an HTML content type',
    {
      tag: ['@regression', '@edge'],
      annotation: { type: 'issue', description: 'BUG-002: the API labels its JSON as text/html.' },
    },
    async ({ api }) => {
      const result = await api.getProducts();

      // Documents current behaviour; "application/json" would be correct.
      expectResponseCode(result, ResponseCode.OK);
      expect(result.raw.headers()['content-type']).toContain('text/html');
    },
  );
});
