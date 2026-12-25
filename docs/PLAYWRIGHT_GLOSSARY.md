# Playwright Glossary

Every Playwright and TypeScript term used in this repository, explained in plain words. If you have never used Playwright, read this page first.

## Opening pages and moving around

| Code                                  | What it does                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `page`                                | One browser tab. Almost everything happens through it.                                                                                |
| `page.goto('/login')`                 | Opens a page, like typing an address into the address bar. A path such as `/login` is added to `baseURL` from `playwright.config.ts`. |
| `page.reload()`                       | Refreshes the current page (F5).                                                                                                      |
| `page.waitForURL(/\/view_cart$/)`     | Waits until the address bar shows a matching address.                                                                                 |
| `page.waitForLoadState('load')`       | Waits until the page and all of its scripts have finished loading.                                                                    |
| `page.on('dialog', ...)`              | Listens for browser pop-ups (`alert`, `confirm`) so the test can accept or record them.                                               |
| `page.waitForEvent('download')`       | Waits for a file download to start and returns it.                                                                                    |
| `page.waitForResponse(/add_to_cart/)` | Waits for the answer to a matching request and returns it, for example to read its status.                                            |
| `page.on('request', ...)`             | Calls a function for every request the page sends. Used to check that a form really sends something.                                  |
| `page.mouse.wheel(0, -500)`           | Turns the mouse wheel; a negative second number scrolls up.                                                                           |

## Finding elements (locators)

A **locator** describes how to find an element. It does not search immediately: it searches every time it is used, so it always sees the current page.

| Code                                           | What it finds                                                                                                                                                  |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page.getByRole('button', { name: 'Submit' })` | An element by its role (button, link, heading, textbox...) and its visible name. This is how screen readers and users see the page, so it is the first choice. |
| `page.getByText('Cart is empty!')`             | An element that contains this text.                                                                                                                            |
| `page.getByPlaceholder('Search Product')`      | An input by the grey hint text inside it.                                                                                                                      |
| `page.getByLabel('Email')`                     | An input by its label.                                                                                                                                         |
| `page.getByTestId('login-email')`              | An element by its test id. This project maps test ids to the site's `data-qa` attribute (`testIdAttribute` in the config).                                     |
| `page.locator('#cart_info_table')`             | An element by a CSS selector. Used only when none of the above is possible; the code then has a comment saying why.                                            |
| `locator.filter({ hasText: 'Blue Top' })`      | Keeps only the matches that contain this text.                                                                                                                 |
| `locator.first()`                              | The first match.                                                                                                                                               |
| `locator.filter({ visible: true })`            | Keeps only the matches that are visible, for example the current slide of a carousel.                                                                          |
| `{ exact: true }`                              | Match the whole text exactly, not just part of it, and respect letter case.                                                                                    |

## Doing things (actions)

Every action waits automatically until the element is visible, enabled and not moving. That is why the code never needs fixed pauses.

| Code                               | What it does                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| `locator.click()`                  | Clicks the element.                                                                                |
| `locator.fill('text')`             | Clears an input and types the text into it.                                                        |
| `locator.check()`                  | Ticks a checkbox or selects a radio button.                                                        |
| `locator.selectOption('5')`        | Chooses an option in a drop-down, by value or `{ label: 'India' }`.                                |
| `locator.setInputFiles(path)`      | Chooses a file in a file-upload field.                                                             |
| `locator.evaluate(fn)`             | Runs a small piece of JavaScript on the element inside the browser (used to read form validation). |
| `locator.evaluateAll(fn)`          | The same, but the function gets all matching elements at once (used to read a list of cards).      |
| `locator.scrollIntoViewIfNeeded()` | Scrolls the page until the element is on the screen.                                               |

## Checking results (assertions)

`expect(...)` checks that something is true. **Web-first** assertions (all the `await expect(locator)...` ones) keep retrying until the condition is met or the timeout (10 s here) runs out. This removes most timing problems.

| Code                                                | It passes when...                                                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `await expect(locator).toBeVisible()`               | the element is on the screen.                                                                                  |
| `await expect(locator).toBeHidden()`                | the element is not on the screen (or does not exist).                                                          |
| `await expect(locator).toBeInViewport()`            | the element is in the part of the page that the window shows now, without scrolling.                           |
| `await expect(locator).toHaveText('Rs. 500')`       | the element's text is exactly this.                                                                            |
| `await expect(locator).toContainText('Polo')`       | the element's text contains this.                                                                              |
| `await expect(locator).toHaveCount(2)`              | exactly 2 elements match.                                                                                      |
| `await expect(locator).toHaveValue('abc')`          | an input's current value is this.                                                                              |
| `await expect(locator).toHaveAttribute('required')` | the element has this HTML attribute.                                                                           |
| `await expect(locator).toBeDisabled()`              | the element cannot be used.                                                                                    |
| `await expect(page).toHaveURL(/\/checkout$/)`       | the address bar matches.                                                                                       |
| `await expect.poll(() => fn()).toBe(true)`          | the function returns the value; it is called again and again until it does.                                    |
| `await expect(async () => { ... }).toPass()`        | the whole block succeeds; the block is retried on failure. Used to retry requests when the site is overloaded. |
| `expect(value).toBe(5)`                             | a plain value equals 5 (no retrying; for data that is already known).                                          |

## Organising tests

| Code                                                           | What it does                                                                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `test('title', async ({ page }) => { ... })`                   | Defines one test. The words inside `{ }` are the fixtures the test needs.                                         |
| `test.describe('Cart', () => { ... })`                         | Groups related tests under a common name in the report.                                                           |
| `test.step('log in', async () => { ... })`                     | Names a part of a long test; the report shows each step separately.                                               |
| `{ tag: ['@smoke', '@regression'] }`                           | Labels a test so it can be selected with `--grep @smoke`. See `tests/TEST_CATALOG.md`.                            |
| `{ annotation: { type: 'issue', description: 'BUG-003...' } }` | Attaches a note to the test that is shown in the HTML report. Used to link a test to a bug report.                |
| `test.extend({ ... })`                                         | Creates new fixtures (see `src/fixtures`).                                                                        |
| `mergeTests(a, b)`                                             | Combines several sets of fixtures into one `test` object.                                                         |
| `test.skip(condition, reason)`                                 | Does not run the test and shows the reason in the report. Here it is used only when the site refuses the machine. |
| `{ auto: true }`                                               | Makes a fixture run for every test, even if the test does not ask for it.                                         |
| **fixture**                                                    | Something Playwright prepares before a test and cleans up after it, for example a logged-in user.                 |

## API testing

| Code                                           | What it does                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `request`                                      | Playwright's built-in HTTP client (no browser needed).                                    |
| `request.fetch(url, { method, form, params })` | Sends an HTTP request. `form` sends form data; `params` adds `?key=value` to the address. |
| `response.status()`                            | The HTTP status code, for example 200 or 405.                                             |
| `response.text()`                              | The response body as text.                                                                |
| `await expect(response).toBeOK()`              | Passes when the status is 200 to 299.                                                     |

## Project settings

| Term             | Meaning                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **project**      | A named group of settings in `playwright.config.ts`, for example "chromium" or "api". Every test runs once per project that matches it. |
| **worker**       | A separate process that runs tests. Two workers means two tests at the same time.                                                       |
| **retries**      | How many times a failed test is run again. A test that fails first and then passes is marked "flaky".                                   |
| **trace**        | A recording of a test: every action, a screenshot before and after it, network calls and console output. Opened in the Trace Viewer.    |
| **shard**        | One slice of the suite. CI splits the tests into 4 shards that run on 4 machines at once.                                               |
| **global setup** | A function that runs once, before all tests (`src/config/global-setup.ts`). Here it checks that the site lets this machine in.          |
| **reporter**     | The output format of a run: `list` (terminal), `html` (web page), `blob` (raw data for merging), `github` (annotations in GitHub).      |

## TypeScript notes

| Code                    | Meaning                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `async` / `await`       | Browser actions take time. `await` waits for one to finish before the next line runs. Forgetting `await` is a common source of flaky tests, so ESLint reports it. |
| `readonly`              | The value is set once in the constructor and never changes.                                                                                                       |
| `private` / `protected` | Only the class itself (or its child classes) may use it.                                                                                                          |
| `products[0]!`          | The `!` tells TypeScript "I know this exists"; used when the test has just checked it.                                                                            |
| `Promise<void>`         | The function is asynchronous and returns nothing.                                                                                                                 |

## Network control

| Code                              | What it does                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `context.route(pattern, handler)` | Catches every request that matches the pattern before it leaves the browser.     |
| `route.abort()`                   | Blocks the request. Used for ads and trackers.                                   |
| `route.fulfill({ body })`         | Answers the request locally, without asking the site. Used for product pictures. |
