/**
 * WHAT THIS FILE IS
 * The single entry point for test data. Specs import data from here instead of
 * reading JSON files themselves.
 *
 * Every JSON file is validated with a zod schema when it is loaded, so a typo
 * in a data file (for example a misspelled HTTP method) fails immediately with
 * a clear message instead of producing a confusing test failure later.
 */
import path from 'node:path';
import { z } from 'zod';
import { Endpoint } from '../api/endpoints';
import catalogFiltersJson from './catalog-filters.json';
import methodNotAllowedJson from './method-not-allowed.json';
import paymentJson from './payment.json';
import searchTermsJson from './search-terms.json';
import type { PaymentCard } from './types';

const SearchTermSchema = z.object({ term: z.string().min(1), description: z.string().min(1) });

const MethodNotAllowedSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  endpoint: z.enum(Object.values(Endpoint) as [string, ...string[]]),
  /** "body": HTTP 200 with responseCode 405 in the JSON; "http": a real HTTP 405. */
  contract: z.enum(['body', 'http']),
});

const CatalogFiltersSchema = z.object({
  categories: z.array(
    z.object({
      top: z.enum(['Women', 'Men', 'Kids']),
      sub: z.string().min(1),
      heading: z.string().min(1),
    }),
  ),
  brands: z.array(z.string().min(1)).min(1),
});

const PaymentCardSchema = z.object({
  nameOnCard: z.string(),
  cardNumber: z.string(),
  cvc: z.string(),
  expiryMonth: z.string(),
  expiryYear: z.string(),
});

export type SearchTermCase = z.infer<typeof SearchTermSchema>;
export type MethodNotAllowedCase = z.infer<typeof MethodNotAllowedSchema>;

/** Search terms for the data-driven search tests (src/data/search-terms.json). */
export const searchTerms: readonly SearchTermCase[] = z
  .array(SearchTermSchema)
  .parse(searchTermsJson);

/** Endpoint + method pairs that the API must reject (src/data/method-not-allowed.json). */
export const methodNotAllowedCases: readonly MethodNotAllowedCase[] = z
  .array(MethodNotAllowedSchema)
  .parse(methodNotAllowedJson);

/** Categories and brands for the data-driven filter tests (src/data/catalog-filters.json). */
export const catalogFilters = CatalogFiltersSchema.parse(catalogFiltersJson);

/** The checkout page accepts any card details; this is a well-known test number, not real data. */
export const testCard: PaymentCard = PaymentCardSchema.parse(paymentJson);

/** Card data that is invalid in every field, used to show the missing payment validation (BUG-006). */
export const invalidCard: PaymentCard = {
  nameOnCard: 'X',
  cardNumber: 'abcd',
  cvc: 'zz',
  expiryMonth: '13',
  expiryYear: '1999',
};

/** Absolute path of the file uploaded by the contact form test. */
export const uploadFile = path.join(__dirname, 'upload', 'sample-attachment.txt');

export * from './types';
