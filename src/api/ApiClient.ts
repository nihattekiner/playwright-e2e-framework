/**
 * WHAT THIS FILE IS
 * A small, typed wrapper around the site's REST API. Instead of building HTTP
 * requests by hand in every test, a test calls a method such as
 * `api.createAccount(user)` or `api.getProducts()`. The client sends the request
 * in the format the server expects (form data), retries if the server is
 * overloaded (5xx), and returns both the HTTP status and the API's own
 * `responseCode` from the response body.
 */
import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { env } from '../config/env';
import type { Credentials, UserAccount } from '../data/types';
import { blockReason } from '../utils/siteAccess';
import { Endpoint, type EndpointName, type HttpMethod } from './endpoints';
import { EnvelopeSchema } from './schemas';

type FormData = Record<string, string>;

/**
 * Normalised view of an API call.
 *
 * automationexercise.com answers HTTP 200 for *every* request, including errors,
 * and reports the real outcome in a `responseCode` field of the JSON body
 * (e.g. 405 for an unsupported method). Exposing both values side by side lets
 * tests assert on the business code while still guarding the transport layer.
 */
export interface ApiResult<TBody = unknown> {
  /** HTTP status of the response (expected to be 200 even for errors). */
  readonly httpStatus: number;
  /**
   * Business status code from the JSON body, or `null` when the body has none.
   * A few endpoints reject unsupported methods with a real HTTP 405 and a
   * framework-style body ({"detail": "..."}) instead; see docs/BUG_REPORTS.md (BUG-004).
   */
  readonly responseCode: number | null;
  /** Parsed JSON body; validate it with a zod schema before trusting its shape. */
  readonly body: TBody;
  /** Original Playwright response, for headers or debugging. */
  readonly raw: APIResponse;
}

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string = env.apiUrl,
  ) {}

  // ---------------------------------------------------------------- products

  getProducts(): Promise<ApiResult> {
    return this.send('GET', Endpoint.productsList);
  }

  getBrands(): Promise<ApiResult> {
    return this.send('GET', Endpoint.brandsList);
  }

  /** Pass `undefined` to omit the `search_product` parameter entirely. */
  searchProduct(term: string | undefined): Promise<ApiResult> {
    return this.send(
      'POST',
      Endpoint.searchProduct,
      term === undefined ? {} : { search_product: term },
    );
  }

  // ---------------------------------------------------------------- accounts

  verifyLogin(credentials: Partial<Credentials>): Promise<ApiResult> {
    return this.send('POST', Endpoint.verifyLogin, stripUndefined(credentials));
  }

  createAccount(user: UserAccount): Promise<ApiResult> {
    return this.send('POST', Endpoint.createAccount, { ...user });
  }

  updateAccount(user: UserAccount): Promise<ApiResult> {
    return this.send('PUT', Endpoint.updateAccount, { ...user });
  }

  getUserDetailByEmail(email: string): Promise<ApiResult> {
    return this.send('GET', Endpoint.getUserDetailByEmail, { email });
  }

  deleteAccount(credentials: Credentials): Promise<ApiResult> {
    return this.send('DELETE', Endpoint.deleteAccount, { ...credentials });
  }

  // ---------------------------------------------------------------- transport

  /**
   * Low-level call, public so negative tests can hit an endpoint with a method
   * it does not support. GET sends `data` as query parameters; every other
   * method sends it as application/x-www-form-urlencoded, which is what the
   * API expects (JSON bodies are ignored by the server).
   */
  async send(method: HttpMethod, endpoint: EndpointName, data: FormData = {}): Promise<ApiResult> {
    const url = `${this.baseUrl}/${endpoint}`;

    // Business errors always come back as HTTP 200, so a 5xx can only mean the
    // public server is overloaded ("queue full" 503). Retry it with back-off;
    // never retry anything below 500, or real failures would be masked.
    let response: APIResponse | undefined;
    await expect(async () => {
      response = await this.request.fetch(url, {
        method,
        ...(method === 'GET' ? { params: data } : { form: data }),
      });
      expect(response.status(), `${method} ${url} returned a server error`).toBeLessThan(500);
    }).toPass({ intervals: [2_000, 5_000, 10_000], timeout: 40_000 });
    if (!response) {
      throw new Error(`${method} ${url} produced no response`);
    }

    // The server labels JSON as text/html, so parse the text ourselves
    // instead of relying on the content-type header.
    const text = await response.text();
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      const refused = blockReason(response.status(), text);
      throw new Error(
        refused
          ? `${method} ${url}: the site's bot protection refused this machine (${refused})`
          : `${method} ${url} did not return JSON (HTTP ${response.status()}): ${text.slice(0, 200)}`,
      );
    }

    const envelope = EnvelopeSchema.safeParse(body);

    return {
      httpStatus: response.status(),
      responseCode: envelope.success ? envelope.data.responseCode : null,
      body,
      raw: response,
    };
  }
}

function stripUndefined(input: Partial<Credentials>): FormData {
  return Object.fromEntries(
    Object.entries(input).filter((entry): entry is [string, string] => entry[1] !== undefined),
  );
}
