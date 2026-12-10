/**
 * WHAT THIS FILE IS
 * zod schemas: machine-readable descriptions of what each API response must
 * look like (which fields, which types). A test passes a response through a
 * schema; if a field is missing or has the wrong type, the test fails with a
 * clear list of what is wrong.
 */
import { z } from 'zod';

/**
 * Every response body carries a business status code, regardless of HTTP status.
 */
export const EnvelopeSchema = z.object({
  responseCode: z.number().int(),
});

/** Shape of every message-only response (errors, create/update/delete confirmations). */
export const MessageResponseSchema = EnvelopeSchema.extend({
  message: z.string().min(1),
});

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price: z.string().regex(/^Rs\. \d+$/, 'price must look like "Rs. 500"'),
  brand: z.string().min(1),
  category: z.object({
    usertype: z.object({ usertype: z.string().min(1) }),
    category: z.string().min(1),
  }),
});

export const ProductsResponseSchema = EnvelopeSchema.extend({
  responseCode: z.literal(200),
  products: z.array(ProductSchema),
});

export const BrandSchema = z.object({
  id: z.number().int().positive(),
  brand: z.string().min(1),
});

export const BrandsResponseSchema = EnvelopeSchema.extend({
  responseCode: z.literal(200),
  brands: z.array(BrandSchema).min(1),
});

/**
 * The API list documents the request parameters of getUserDetailByEmail but not
 * the response shape, so only identity fields are required; the rest are typed
 * loosely and checked explicitly in the tests that rely on them.
 */
export const UserDetailSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  email: z.email(),
  title: z.string().optional(),
  birth_day: z.string().optional(),
  birth_month: z.string().optional(),
  birth_year: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  company: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  zipcode: z.string().optional(),
});

export const UserDetailResponseSchema = EnvelopeSchema.extend({
  responseCode: z.literal(200),
  user: UserDetailSchema,
});

/**
 * Body of the endpoints that reject an unsupported method at the HTTP level
 * (real 405 status) instead of with a responseCode in the body.
 */
export const HttpErrorSchema = z.object({
  detail: z.string().min(1),
});

export type Product = z.infer<typeof ProductSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type UserDetail = z.infer<typeof UserDetailSchema>;
export type MessageResponse = z.infer<typeof MessageResponseSchema>;
