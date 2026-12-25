# Architecture Decision Records

Short records of the decisions that shape this framework. Each one states the context, the decision and its consequences, including trade-offs.

---

## ADR-001: Create test data through the API and test behaviour through the UI

**Context.** UI tests that register a user through the form before every login test are slow. They also fail for reasons unrelated to the feature under test, and they leave accounts behind on a shared public site.

**Decision.** The `apiUser` fixture creates a unique account with `createAccount` before the test and removes it with `deleteAccount` in teardown. Accounts created through the UI (the registration test) are registered with `cleanupAccount` and deleted the same way. Teardown accepts `404` so a test that deletes its own account does not fail.

**Consequences.**

- Every test owns its data, so tests run in any order, in parallel and across shards.
- A failing test still cleans up, because fixture teardown always runs.
- The UI signup flow is still covered, by exactly one dedicated test.
- Trade-off: UI tests now depend on the API being up. This is acceptable because the same backend serves both.

---

## ADR-002: Block ads and trackers at the network layer

**Context.** The site loads Google ads, analytics and a consent dialog. They cause vignette overlays that cover buttons, layout shift from late iframes, and slow `load` events. These are the classic causes of flaky tests on this site.

**Decision.** The network fixture overrides `context` and aborts every request matching a block list of ad and tracking hosts (`src/utils/blockList.ts`) before any page is created. As a safety net, `page.addLocatorHandler` dismisses the consent dialog whenever it would block an action. With the ads gone, `load` fires quickly, so navigation waits for `load` (see ADR-006 for why the site's own scripts must have run).

**Consequences.**

- Tests are deterministic and faster, and need no retries to hide noise.
- Trade-off: we no longer test the page exactly as an ad-serving visitor sees it. This is intentional: ad rendering is not the behaviour under test.

---

## ADR-003: Treat the body's `responseCode` as the real API status

**Context.** The API returns HTTP `200` for every request. The actual outcome (`201`, `400`, `404`, `405`) is in a `responseCode` field of the JSON body, which is also served with an HTML content type.

**Decision.** `ApiClient` parses the body itself, validates that a numeric `responseCode` exists, and returns `{ httpStatus, responseCode, body, raw }`. Tests assert with `expectResponseCode()` and `expectApiMessage()`. Both check the transport status (`200`) and the business code. Exact documented messages live in one constant map.

**Consequences.**

- A negative test cannot pass by accident, as it would if it only checked `response.ok()`.
- If the API ever starts returning proper HTTP status codes, the transport assertion fails loudly in one helper. The fix is a one-line change, not 14.

---

## ADR-004: Send form data, not JSON

**Context.** The POST, PUT and DELETE endpoints only read `application/x-www-form-urlencoded` parameters.

**Decision.** `ApiClient.send()` uses Playwright's `form:` option for every non-GET method and `params:` for GET.

**Consequences.** Requests match what the server expects. Missing-parameter tests omit a key instead of sending an empty value, which is what "missing" means.

---

## ADR-005: Two `test` objects, composed from small fixture files

**Context.** API tests do not need a browser. If they shared a fixture that touches `page` or `context`, Playwright would launch a browser for each of them.

**Decision.**

- `src/fixtures/api.fixture.ts` provides `api`, `apiUser` and `cleanupAccount` only. API specs import this one.
- `src/fixtures/index.ts` merges network, API and page fixtures with `mergeTests`, and adds `loggedInUser`. UI and E2E specs import this one.

**Consequences.** The API project runs without browsers. Each fixture file has one responsibility. Specs list exactly what they need in their signature, which doubles as documentation.

---

## ADR-006: Locator strategy

**Decision.** Locators are chosen in this order: `getByRole`, then `getByLabel` or `getByPlaceholder`, then `getByTestId` (with `testIdAttribute` set to the site's `data-qa`), then a CSS id. A CSS id is used only where the site exposes no accessible name or test id, such as icon-only buttons, the cart table and Bootstrap modals, and each case has a comment explaining why. There is no XPath.

**Consequences.** Locators survive styling changes and mirror how users and assistive technology find elements.

**Lesson learned.** The product cards' "Add to cart" control is an `<a>` without `href`. Without `href`, an anchor has no `link` role (the accessibility tree exposes it as `generic`), so `getByRole('link', { name: 'Add to cart' })` never matched. The first real run showed this in the page snapshot, and the locator now uses `getByText`. The same markup explains a flaky checkout: "Proceed To Checkout" is also an `<a>` without `href` whose click handler is attached by JavaScript. A click that landed before the scripts ran did nothing, so `CartModal.viewCart()` now waits for the cart page's `load` event before the test continues. The first full run (170 tests) showed the same pattern on other pages: the search button and the category accordion are also wired up by JavaScript, and those tests were flaky in every browser. `BasePage.goto()` therefore waits for `load` on every page. Role-based locators depend on correct markup: when the markup is wrong, use the next most user-facing locator rather than CSS.

---

## ADR-007: Project layout: API once, full UI suite in Chromium, happy paths everywhere

**Decision.**

- `api` project: `tests/api`, no browser, runs once.
- `chromium`: every test in `tests/ui` and `tests/e2e`.
- `firefox`, `webkit`: the same files, but `@negative` and `@edge` tests are excluded (`grepInvert`).
- `mobile-chrome` (Pixel 7): only `@smoke`.

**Consequences.** Negative and edge cases check form rules, calculations and API-backed behaviour that do not depend on the browser engine. Running them in three engines would triple the time without finding more defects. Every happy path still runs in all three engines, and the mobile smoke run catches responsive breakage on the critical paths. Running HTTP tests in a browser project would add nothing, so the API project runs them once.

---

## ADR-008: Toolchain versions

**Decision.** Node.js 24 LTS (Node 20 reached end of life in April 2026). TypeScript is pinned to `~6.0`, because typescript-eslint 8 supports TypeScript `< 6.1` and not the new Go-based TypeScript 7 yet. ESLint 10 uses flat config.

**Consequences.** Lint and type-check share one compiler. Moving to TypeScript 7 is a single-line change once typescript-eslint supports it.

---

## ADR-009: CI with sharding, blob reports and GitHub Pages

**Decision.** A lint and type-check job gates four test shards. Each shard uploads a blob report. A final job merges the blobs into one HTML report, uploads it as an artifact and, on `main`, deploys it to GitHub Pages. Retries (2) run only in CI, and a trace is captured on the first retry.

**Consequences.** Wall-clock time scales with shard count, and reviewers get a single report link from the README. Retries are kept out of local runs, so flakiness is visible during development instead of being masked.

---

## ADR-010: Retry server overload (5xx), never business errors

**Context.** automationexercise.com is a free public site. Under load it answers HTTP `503` with a "queue full" page, for both pages and API calls. On the first full local run, 5 of the failures traced back to that page or to the locator issue in ADR-006, not to the behaviour under test.

**Decision.**

- `ApiClient.send()` and `BasePage.goto()` retry only responses with status `>= 500`, using `expect(...).toPass({ intervals: [2s, 5s, 10s] })`. If the site stays down, the test fails right there with a clear "server error" message.
- Adding to the cart gets the same treatment. The site's `cart.js` shows the "Added!" pop-up only in the success callback of `GET /add_to_cart/{id}` and ignores failures, so under load a click can silently do nothing. The page objects pair the click with that request and repeat the click only if the request returned a 5xx (or never started). This was found through two flaky CI runs (CART-02 in WebKit, CART-06 in Firefox).
- Nothing below `500` is ever retried. Business errors arrive as HTTP `200` (ADR-003), so they are never masked.
- Workers are capped: 2 locally, 1 per shard in CI (4 shards, so 4 tests at a time). The suite should not create the overload it then has to retry; ADR-015 removes most of the load a single test creates.
- Server errors that occur after a click (for example, a Cloudflare `520` on `/logout`) are not retried. Retrying arbitrary user actions could repeat side effects such as placing an order twice. Instead, the network fixture records every 5xx from the site. If the test then fails, it adds an `infrastructure` annotation to the report, so an outage is easy to tell apart from a product defect. Retries in CI cover these cases.

**Consequences.** A short outage no longer turns into a misleading locator timeout. Trade-off: a long outage makes a test slower to fail (up to about 40 seconds) before it reports the real cause.

---

## ADR-011: Pin known defects with characterization tests

**Context.** Exploring the site found real defects (docs/BUG_REPORTS.md), for example a one-character password being accepted. A test that expects the _correct_ behaviour would fail on every run, until people learn to ignore red builds.

**Decision.** Such a test asserts the _current_ behaviour and carries an `issue` annotation naming the bug report (for example `BUG-003`). The annotation shows in the HTML report.

**Consequences.** The suite stays green and every known defect is still visible and traceable. When the site fixes a defect, its test fails: that is the signal to flip the assertion and close the report. Trade-off: a reader must notice the annotation to understand that "passing" means "the bug is still there"; the test names and the catalog say so explicitly.

---

## ADR-012: Test IDs in titles and a test catalog

**Decision.** Every test title starts with an ID in square brackets (`[LOGIN-03]`), grouped by feature. `tests/TEST_CATALOG.md` lists every ID with its purpose, type (positive, negative, edge) and tags.

**Consequences.** A failure in CI, a row in the HTML report and a line in the catalog can be matched instantly, the same way test cases are traced in Jira/Xray. `--grep "LOGIN-03"` runs a single test. The catalog has to be updated with each new test; it is part of the definition of done for a test.

---

## ADR-013: Assert browser-native validation through ValidityState

**Context.** Most forms on the site rely on HTML attributes (`required`, `type="email"`). For an empty or malformed field the browser blocks submission and shows a native tooltip. That tooltip is not part of the DOM, and no request reaches the server.

**Decision.** Negative form tests read the field's `ValidityState` (`valueMissing`, `typeMismatch`) through `validityFlag()` and `expect.poll`, and also assert that the page did not change (same URL, no success message).

**Consequences.** The tests verify what the user actually experiences (the form is not submitted), without depending on browser-specific tooltip text, which differs between Chromium, Firefox and WebKit.

---

## ADR-014: Skip the tests when the site refuses the machine

**Context.** Between 11 and 24 December 2026, 4 of 14 nightly runs were red. In each of them one or two shards had failed completely, from the first request on, while the other shards of the same run passed. The traces showed why: the site's bot protection answered those CI machines with an empty `403`, or with a page that says "Please wait while your request is being verified..." and HTTP `200`. In 14 nights this happened on 6 of 56 machines. Such a run says nothing about the shop, but it looked like 15 to 30 broken tests.

**Decision.**

- `src/config/global-setup.ts` asks the API for the brand list once, before the first test. If the answer is a refusal, it asks twice more, a few seconds apart.
- If the machine is still refused, an automatic fixture (`src/fixtures/access.fixture.ts`) skips every test with the reason, before any account is created or page opened. In GitHub Actions the run also shows a warning.
- The suite does not try to get past the protection: no disguised browser, no change of address, no repeated attempts. The site decides who may visit it.
- An outage (5xx or no answer) is not a refusal. It is a fact about the site, so the tests run and report it (ADR-010).
- The CI job that merges the reports fails if no shard could test anything, so a green run always means that something was tested.

**Consequences.** A red run means that a test found something. A refused machine costs the site three requests instead of a whole failing shard. Trade-off: a green run may have tested only three quarters of the suite; the skipped tests, their reason and the warning on the run say so.

---

## ADR-015: Answer product pictures locally

**Context.** Most flaky tests in the nightly runs had met the site's `503` "queue full" page. The traces showed where the load came from: in LOGIN-12, 68 of the 77 requests that reached the shop's application were `/get_product_picture/{id}`. The pictures are not static files; the application produces each one, and a product list asks for 34 of them at once. They failed with the same `503` as the pages, so they wait in the same queue. No test looks at a picture.

**Decision.** The network fixture answers `/get_product_picture/{id}` with a small local placeholder. A placeholder is used instead of aborting the request, so the page keeps its layout and the browser reports no errors. `PRODUCT_IMAGES=true` loads the real pictures, for watching a run or taking screenshots.

**Consequences.** The suite puts far less load on a free public site, pages reach their `load` event sooner, and a visit to the shop no longer competes with its own pictures. Trade-off: a missing or wrong product picture would not be noticed. Checking pictures is a job for visual tests (see the roadmap in the README).
