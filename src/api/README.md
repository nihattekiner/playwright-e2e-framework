# src/api: talking to the REST API

## What this folder is for

The website also has an API: addresses such as `https://automationexercise.com/api/productsList` that return data (JSON) instead of web pages. This folder holds everything needed to call that API from tests.

The API is used for two things:

1. **API tests** (`tests/api`): check the API itself.
2. **Test setup in UI tests**: creating a user through the API takes a fraction of a second, while filling the signup form takes many seconds and can fail for unrelated reasons.

## Two important facts about this API

- **It answers HTTP 200 even for errors.** The real result is in a `responseCode` field of the JSON body. For example, a wrong password returns HTTP 200 with `{"responseCode": 404, "message": "User not found!"}`. That is why tests use `expectResponseCode()`, which checks both values. A few endpoints do return a real HTTP 405 (see BUG-004 in `docs/BUG_REPORTS.md`).
- **It expects form data, not JSON.** POST, PUT and DELETE requests send `application/x-www-form-urlencoded` data, like an HTML form.

## Files

| File               | What it is                                         |
| ------------------ | -------------------------------------------------- |
| `ApiClient.ts`     | The class that sends requests.                     |
| `endpoints.ts`     | Names of all endpoints, status codes and messages. |
| `schemas/index.ts` | zod schemas: the expected shape of each response.  |
| `assertions.ts`    | Shared checks for API responses.                   |

## Method reference

### ApiClient.ts

Every method returns an `ApiResult` with:

- `httpStatus`: the HTTP status (normally 200).
- `responseCode`: the business code from the body (200, 201, 400, 404, 405), or `null` if the body has none.
- `body`: the parsed JSON.
- `raw`: Playwright's original response.

| Method                               | Endpoint                   | What it does                                                                                                |
| ------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `getProducts()`                      | `GET productsList`         | Returns all products.                                                                                       |
| `getBrands()`                        | `GET brandsList`           | Returns all brands.                                                                                         |
| `searchProduct(term)`                | `POST searchProduct`       | Searches products. `searchProduct(undefined)` sends no parameter (to test the error).                       |
| `verifyLogin({ email, password })`   | `POST verifyLogin`         | Checks whether the credentials are valid. Leave a field out to test a missing parameter.                    |
| `createAccount(user)`                | `POST createAccount`       | Creates an account.                                                                                         |
| `getUserDetailByEmail(email)`        | `GET getUserDetailByEmail` | Returns an account's details.                                                                               |
| `updateAccount(user)`                | `PUT updateAccount`        | Changes an account (email + password identify it).                                                          |
| `deleteAccount({ email, password })` | `DELETE deleteAccount`     | Deletes an account.                                                                                         |
| `send(method, endpoint, data)`       | any                        | Low-level call with any method and any data, used for negative tests such as "POST to a GET-only endpoint". |

### assertions.ts

| Function                                           | It passes when...                                                     |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `expectResponseCode(result, 200)`                  | the HTTP status is 200 and the body's `responseCode` is 200.          |
| `expectApiMessage(result, 404, 'User not found!')` | as above, plus the body's `message` is exactly this text.             |
| `expectSchema(Schema, body)`                       | the body matches the zod schema. Returns the body with correct types. |
| `expectHttpMethodNotAllowed(result)`               | the HTTP status itself is 405 (used for the endpoints in BUG-004).    |

### endpoints.ts

| Export         | What it holds                                                                          |
| -------------- | -------------------------------------------------------------------------------------- |
| `Endpoint`     | Endpoint names, for example `Endpoint.createAccount`.                                  |
| `ResponseCode` | `OK` 200, `CREATED` 201, `BAD_REQUEST` 400, `NOT_FOUND` 404, `METHOD_NOT_ALLOWED` 405. |
| `ApiMessage`   | Every exact message the API returns, for example `ApiMessage.userNotFound`.            |

### schemas/index.ts

| Schema                     | Describes                                                |
| -------------------------- | -------------------------------------------------------- |
| `ProductsResponseSchema`   | The productsList and searchProduct response.             |
| `BrandsResponseSchema`     | The brandsList response.                                 |
| `UserDetailResponseSchema` | The getUserDetailByEmail response.                       |
| `MessageResponseSchema`    | Any response that only has `responseCode` and `message`. |
| `HttpErrorSchema`          | The `{"detail": "..."}` body of a real HTTP 405.         |
