/**
 * WHAT THIS FILE IS
 * Ready-made checks (assertions) for API responses, so every test checks the
 * same things in the same way: the HTTP status, the `responseCode` in the body,
 * the exact message, and the shape of the data (zod schema).
 */
import { expect } from '@playwright/test';
import { z } from 'zod';
import type { ApiResult } from './ApiClient';
import { HttpErrorSchema, MessageResponseSchema } from './schemas';

/**
 * Asserts the business outcome of a call. Because the API always answers
 * HTTP 200, checking `response.ok()` alone would let every error pass; this
 * helper checks the transport status *and* the `responseCode` in the body.
 */
export function expectResponseCode(result: ApiResult, expected: number): void {
  expect(result.httpStatus, 'HTTP status (the API uses 200 for all responses)').toBe(200);
  expect(result.responseCode, `responseCode in body: ${JSON.stringify(result.body)}`).toBe(
    expected,
  );
}

/** Validates data against a zod schema, failing with a readable diff, and returns the typed value. */
export function expectSchema<TSchema extends z.ZodType>(
  schema: TSchema,
  data: unknown,
): z.infer<TSchema> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    // expect.soft would hide the cause; fail loudly with zod's own report.
    throw new Error(`Schema validation failed:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

/** Asserts a message-only response: business code plus exact message text. */
export function expectApiMessage(result: ApiResult, code: number, message: string): void {
  expectResponseCode(result, code);
  const body = expectSchema(MessageResponseSchema, result.body);
  expect(body.message).toBe(message);
}

/**
 * Asserts an HTTP-level 405: the response status itself is 405 and the body is
 * {"detail": "Method \"X\" not allowed."}. Used for the endpoints that do not
 * follow the API's own "HTTP 200 + responseCode" contract (BUG-004).
 */
export function expectHttpMethodNotAllowed(result: ApiResult): void {
  expect(result.httpStatus, 'HTTP status').toBe(405);
  expect(result.responseCode, 'no responseCode in the body').toBeNull();
  const body = expectSchema(HttpErrorSchema, result.body);
  expect(body.detail).toMatch(/not allowed/i);
}
