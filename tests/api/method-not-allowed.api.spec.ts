/**
 * WHAT THIS FILE TESTS
 * Every endpoint must reject the HTTP methods it does not support.
 * Data-driven from src/data/method-not-allowed.json.
 *
 * The API is inconsistent here (BUG-004), so the data file says which of two
 * contracts each endpoint follows:
 * - "body": HTTP 200 with {"responseCode": 405, "message": "..."}
 *   (the API's documented style).
 * - "http": a real HTTP 405 with {"detail": "Method \"X\" not allowed."}.
 */
import { expectApiMessage, expectHttpMethodNotAllowed } from '../../src/api/assertions';
import { ApiMessage, ResponseCode, type EndpointName } from '../../src/api/endpoints';
import { methodNotAllowedCases } from '../../src/data';
import { test } from '../../src/fixtures/api.fixture';

const bodyLevel = methodNotAllowedCases.filter((c) => c.contract === 'body');
const httpLevel = methodNotAllowedCases.filter((c) => c.contract === 'http');

test.describe('Unsupported HTTP methods', { tag: '@api' }, () => {
  for (const { method, endpoint } of bodyLevel) {
    test(
      `[API-METHOD] ${method} ${endpoint} is rejected with 405 in the body`,
      { tag: ['@regression', '@negative'] },
      async ({ api }) => {
        const result = await api.send(method, endpoint as EndpointName);

        expectApiMessage(result, ResponseCode.METHOD_NOT_ALLOWED, ApiMessage.methodNotSupported);
      },
    );
  }

  for (const { method, endpoint } of httpLevel) {
    test(
      `[API-METHOD] ${method} ${endpoint} is rejected with a real HTTP 405`,
      {
        tag: ['@regression', '@negative'],
        annotation: {
          type: 'issue',
          description: 'BUG-004: this endpoint answers a real HTTP 405, unlike the others.',
        },
      },
      async ({ api }) => {
        const result = await api.send(method, endpoint as EndpointName);

        expectHttpMethodNotAllowed(result);
      },
    );
  }
});
