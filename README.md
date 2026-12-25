# playwright-e2e-framework

**Hybrid UI + API end-to-end test framework for an e-commerce site, built with Playwright and TypeScript.
129 test cases cover happy paths, negative input, edge cases and known defects, including every scenario the site publishes for automation practice. Tests set up their own data through the API, run in parallel across browsers, and leave nothing behind.**

[![CI](https://github.com/nihattekiner/playwright-e2e-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/nihattekiner/playwright-e2e-framework/actions/workflows/ci.yml)
[![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-24_LTS-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Latest report](https://img.shields.io/badge/report-latest-blue?logo=githubpages)](https://nihattekiner.github.io/playwright-e2e-framework/)

System under test: [automationexercise.com](https://automationexercise.com), a public practice shop, and its [REST API](https://automationexercise.com/api_list).

---

## Contents

1. [What this project is](#1-what-this-project-is)
2. [What is tested](#2-what-is-tested)
3. [Architecture](#3-architecture)
4. [Key design decisions](#4-key-design-decisions)
5. [Installation, step by step](#5-installation-step-by-step)
6. [Running the tests](#6-running-the-tests)
7. [Watching tests and reading results](#7-watching-tests-and-reading-results)
8. [Code quality checks](#8-code-quality-checks)
9. [Project structure](#9-project-structure)
10. [Writing a new test](#10-writing-a-new-test)
11. [Continuous integration (GitHub Actions)](#11-continuous-integration-github-actions)
12. [Defects found](#12-defects-found)
13. [Troubleshooting](#13-troubleshooting)
14. [Screenshots](#14-screenshots)
15. [Roadmap](#15-roadmap)
16. [License](#16-license)

---

## 1. What this project is

This repository is an **automated test suite**: code that opens a real browser, uses the website like a customer would (logs in, searches, fills the cart, pays) and checks that every step works. It also calls the website's API directly and checks its answers.

It is built like a framework a QA team would maintain:

- **Page Object Model**: the knowledge of _where_ things are on each page lives in one class per page, so tests stay short and a website change is fixed in one place.
- **Fixtures** prepare and clean up everything a test needs (for example, a fresh user account) automatically.
- **Hybrid UI + API**: test data is created through the fast API; the behaviour under test is exercised through the UI.
- **CI/CD**: every push runs lint, type-check and the full suite on GitHub Actions in 4 parallel shards, and publishes an HTML report.

Every folder has its own README that explains its files and methods in plain words. New to Playwright? Start with the [Playwright Glossary](docs/PLAYWRIGHT_GLOSSARY.md).

## 2. What is tested

| Area                               | Test cases | What is covered                                                                                                                                                                                                | Tags                                                          |
| ---------------------------------- | :--------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Login and logout                   |     14     | Valid login, wrong/unknown credentials, empty fields, malformed email, one-character and case-changed passwords, email in upper case, spaces in email, SQL-injection-style input, session after reload, logout | `@smoke` `@regression` `@negative` `@edge` `@security`        |
| Signup                             |     10     | Full registration, mandatory-only registration, duplicate email, empty and malformed fields, pre-filled step 2, required-field rules, missing password policy                                                  | `@smoke` `@regression` `@negative` `@edge` `@security`        |
| Account                            |     1      | Delete an account from the UI, verified through the API                                                                                                                                                        | `@regression`                                                 |
| Home page                          |     5      | Test Cases page, scrolling back up with and without the arrow, recommended items vs the catalogue, web fonts                                                                                                   | `@regression` `@edge`                                         |
| Products, search, filters, reviews |     17     | Product list and details vs API, search (match, no match, case, empty, script injection), 3 categories, 3 brands, product reviews and whether they are really sent                                             | `@smoke` `@regression` `@negative` `@edge` `@security`        |
| Cart                               |     12     | Add (list, detail page, recommended items), quantity, totals, same product twice, large, negative and empty quantity, remove, empty cart, guest cart kept after login                                          | `@smoke` `@regression` `@edge`                                |
| Checkout and payment               |     9      | Order placement, guest prompt, guest opening checkout by address, addresses, total amount, required card fields, cart emptied after order, invalid card data                                                   | `@regression` `@negative` `@edge` `@security`                 |
| Contact form and newsletter        |     9      | Success message (with file upload; newsletter from the home and cart pages), empty and invalid email, whether the data is really sent                                                                          | `@regression` `@negative` `@edge`                             |
| End-to-end journeys                |     2      | Existing customer buys and downloads the invoice; guest registers during checkout and buys                                                                                                                     | `@e2e` `@smoke` `@regression`                                 |
| REST API                           |     50     | All 8 endpoints: schemas, data consistency, stored data returned unchanged, every documented error, missing parameters, letter case, 11 unsupported methods, privacy, known API defects                        | `@api` `@smoke` `@regression` `@negative` `@edge` `@security` |
| **Total**                          |  **129**   | **202 executions per run**: Chromium, Firefox, WebKit, a Pixel 7 smoke run and the API project                                                                                                                 |                                                               |

Every test, with its ID and what it proves: **[tests/TEST_CATALOG.md](tests/TEST_CATALOG.md)**. The site publishes 26 UI scenarios and 14 API scenarios for automation practice; the [coverage map](tests/TEST_CATALOG.md#coverage-of-the-published-scenarios) shows which test covers each of them.

## 3. Architecture

```mermaid
flowchart LR
    subgraph Data["src/data"]
        JSON[JSON data files<br/>validated with zod]
        FACTORY[userFactory<br/>faker]
    end

    subgraph Fixtures["src/fixtures (test.extend)"]
        ACC[access<br/>skips if the site refuses this machine]
        NET[network<br/>ad blocking · placeholders · outage notes]
        APIF[api<br/>ApiClient · apiUser · cleanup]
        PAGES[pages<br/>page objects]
        USER[loggedInUser]
    end

    subgraph Layers
        PO[Page Objects<br/>BasePage + components]
        CLIENT[ApiClient<br/>form data · responseCode · 5xx retry]
        SCHEMA[zod schemas]
    end

    subgraph Tests
        UI[tests/ui<br/>77 tests]
        API[tests/api<br/>50 tests]
        E2E[tests/e2e<br/>2 journeys]
    end

    JSON --> Tests
    FACTORY --> APIF
    ACC --> APIF
    NET --> PAGES
    PAGES --> PO
    APIF --> CLIENT
    CLIENT --> SCHEMA
    APIF --> USER
    PAGES --> USER

    PO --> UI
    PO --> E2E
    USER --> UI
    USER --> E2E
    CLIENT --> API
    CLIENT --> UI
    CLIENT --> E2E

    Tests --> CI[GitHub Actions<br/>lint → 4 shards]
    CI --> REPORT[Merged HTML report<br/>on GitHub Pages]
```

How to read it: a test asks for fixtures; fixtures give it page objects, an API client and ready test users; page objects drive the browser, the API client calls the REST API; GitHub Actions runs everything and publishes one report.

## 4. Key design decisions

Full reasoning, alternatives and trade-offs: [docs/DECISIONS.md](docs/DECISIONS.md) (15 decision records).

- **Hybrid setup.** Test users are created with `createAccount` and deleted with `deleteAccount` inside a fixture. Only the behaviour under test goes through the UI. Tests are independent, parallel-safe and clean up after themselves, even on failure.
- **Ads blocked at the network layer.** The site's ads and consent dialog were the main source of flakiness. Ad and tracker hosts are aborted with `context.route` before a page exists, and `page.addLocatorHandler` dismisses the consent dialog if it appears.
- **`responseCode` is the real status.** The API returns HTTP 200 for almost every response, errors included, and puts the real status in the JSON body. `expectResponseCode()` asserts both, so a negative test cannot pass by accident.
- **Overload-aware, not retry-happy.** The public site answers `503 queue full` or Cloudflare `520` under load. Navigation and API calls retry only 5xx responses with back-off (`expect.toPass`), workers are capped, and a failure after an outage gets an `infrastructure` note in the report. Business errors are never retried.
- **Light on the site.** Traces showed that about 9 in 10 requests that a login test sent to the shop's application were product pictures, which no test looks at. The network fixture answers them locally with a placeholder.
- **A refused machine is skipped, not failed.** The site's bot protection does not let every CI machine in. The run checks this once before the first test; on a refused machine all tests are reported as skipped, with the reason, instead of failing one by one.
- **Cross-layer assertions.** UI tests compare the page with the API: product details, search counts, brand counts, deleted accounts.
- **Characterization tests for known defects.** Each of the 16 defects found on the site is pinned by a test with an `issue` annotation. The suite stays green, and a fix on the site makes the matching test fail, signalling that the bug report can be closed.
- **Success messages are checked, not trusted.** Three forms say "success" without sending anything. The tests record what leaves the browser and compare it with the message.
- **Browser-native validation tested through `ValidityState`.** Empty or malformed fields are blocked by the browser before any request; the tests read the field's validity instead of browser-specific tooltip text.
- **Full suite in Chromium, happy paths in every engine.** Negative and edge cases do not depend on the browser engine, so they run once; happy paths run in Chromium, Firefox and WebKit; smoke tests also run on a Pixel 7 viewport.
- **Locators.** `getByRole`, `getByLabel`, `getByPlaceholder` and `getByTestId` (mapped to the site's `data-qa`) come first; a CSS id only where the site offers nothing better, always with a comment. No XPath.

## 5. Installation, step by step

Follow the steps in order. Every command is typed into a **terminal**:

- **Windows:** press the Windows key, type `PowerShell`, press Enter.
- **macOS:** press Cmd + Space, type `Terminal`, press Enter.
- **Linux:** open your distribution's terminal (often Ctrl + Alt + T).

### 5.1 Install Git

Git downloads the code and keeps its history.

| System                | How                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Windows               | Download "Git for Windows" from <https://git-scm.com/download/win>, run the installer and keep the default options.                    |
| macOS                 | Run `git --version`. If Git is missing, macOS offers to install the Command Line Tools; accept. Or, with Homebrew: `brew install git`. |
| Linux (Debian/Ubuntu) | `sudo apt update && sudo apt install -y git`                                                                                           |

Check it, then tell Git who you are (used for commits):

```bash
git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

> Using **GitHub Desktop** only? It does not add `git` to the terminal. Install Git for Windows as well if you want to run git commands.

### 5.2 Install Node.js 24 LTS

Playwright runs on Node.js. This project needs **version 24** (the current LTS); the exact version is in [`.nvmrc`](.nvmrc).

**Option A: installer (simplest)**

1. Open <https://nodejs.org/en/download>.
2. Choose **24 (LTS)**, download the installer for your system and run it with the default options. On Windows, keep "Add to PATH" ticked.
3. **Close and reopen** the terminal so it finds the new commands.

**Option B: a version manager (recommended if you work on several projects)**

| System        | Commands                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows       | Install [nvm-windows](https://github.com/coreybutler/nvm-windows/releases) (`nvm-setup.exe`), reopen PowerShell, then `nvm install 24` and `nvm use 24`.                        |
| macOS / Linux | Install [nvm](https://github.com/nvm-sh/nvm#installing-and-updating), reopen the terminal, then run `nvm install` and `nvm use` inside the project folder (they read `.nvmrc`). |

**Check the installation:**

```bash
node -v    # must print v24.x.x
npm -v     # prints 10.x or newer
```

### 5.3 (Recommended) Install Visual Studio Code

1. Download it from <https://code.visualstudio.com>.
2. Open the Extensions panel (Ctrl + Shift + X / Cmd + Shift + X) and install:
   - **Playwright Test for VSCode** (Microsoft): run and debug tests from the editor.
   - **ESLint** and **Prettier - Code formatter**: show lint errors and format on save.

### 5.4 Get the code

Pick one:

```bash
# With git
git clone https://github.com/nihattekiner/playwright-e2e-framework.git
cd playwright-e2e-framework
```

- **GitHub Desktop:** File → Clone repository → URL → paste the repository URL → Clone.
- **ZIP:** on the GitHub page, Code → Download ZIP, extract it, and open a terminal in the extracted folder.

All commands below must be run **inside the project folder** (the one that contains `package.json`).

### 5.5 Install the dependencies

```bash
npm ci
```

This reads `package-lock.json` and installs the exact versions of Playwright, TypeScript, ESLint, Prettier, zod, faker and dotenv into a `node_modules` folder. Use `npm ci` rather than `npm install`, so everyone gets identical versions.

### 5.6 Install the browsers

Playwright uses its own tested builds of Chromium, Firefox and WebKit.

```bash
# Windows and macOS
npx playwright install

# Linux (also installs the system libraries the browsers need)
npx playwright install --with-deps
```

The download is a few hundred MB and happens once per Playwright version.

### 5.7 (Optional) Create your `.env` file

The defaults work out of the box. To change a setting, copy the example file and edit the copy:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

| Variable         | Default                          | Purpose                                                                          |
| ---------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| `BASE_URL`       | `https://automationexercise.com` | The website under test.                                                          |
| `API_PATH`       | `/api`                           | API path, added to `BASE_URL`.                                                   |
| `SLOW_MO`        | `0`                              | Milliseconds between browser actions, to watch a run slowly (for example `800`). |
| `PRODUCT_IMAGES` | `false`                          | `true` loads the real product pictures in UI tests instead of a placeholder.     |

`.env` is listed in `.gitignore` and never committed. The project needs **no secrets**: every test user is generated at runtime and deleted afterwards.

### 5.8 Check that everything works

```bash
npm run test:api
```

After a few seconds you should see `50 passed`. If you do, the setup is complete.

## 6. Running the tests

| Goal                                                  | Command                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| Everything (all projects, 202 executions)             | `npm test`                                                                    |
| Only Chromium (79 UI + E2E tests)                     | `npx playwright test --project=chromium`                                      |
| Only the API tests                                    | `npm run test:api`                                                            |
| Smoke tests only                                      | `npm run test:smoke`                                                          |
| Full regression                                       | `npm run test:regression`                                                     |
| End-to-end journeys only                              | `npm run test:e2e`                                                            |
| Any tag                                               | `npx playwright test --grep @negative`                                        |
| Several tags (OR)                                     | `npx playwright test --grep "@edge\|@security"`                               |
| Everything except a tag                               | `npx playwright test --grep-invert @security`                                 |
| One file                                              | `npx playwright test tests/ui/cart.spec.ts`                                   |
| One test by ID                                        | `npx playwright test --grep "CART-05"`                                        |
| With a visible browser                                | `npm run test:headed`                                                         |
| Visible and slowed down (Windows)                     | `$env:SLOW_MO=800; npm run test:headed -- tests/e2e`                          |
| Visible and slowed down (macOS/Linux)                 | `SLOW_MO=800 npm run test:headed -- tests/e2e`                                |
| Visible, with the real product pictures (Windows)     | `$env:PRODUCT_IMAGES="true"; npm run test:headed -- tests/e2e`                |
| Interactive UI mode                                   | `npx playwright test --ui --project=chromium`                                 |
| Step-by-step debugger                                 | `npx playwright test --grep "LOGIN-01" --project=chromium --debug`            |
| Retry failed tests (useful when the site is unstable) | `npx playwright test --retries=2`                                             |
| Run a test 5 times (check for flakiness)              | `npx playwright test --grep "CHECKOUT-01" --project=chromium --repeat-each=5` |
| Record a trace for every test                         | `npx playwright test --project=chromium --trace on`                           |
| List tests without running them                       | `npx playwright test --list`                                                  |

Notes:

- `npm test` and `npx playwright test` are the same; the `npm run ...` shortcuts are defined in `package.json`.
- Locally, 2 tests run at the same time (`workers: 2`), because the public site rejects too many parallel visitors.
- In Firefox and WebKit, `@negative` and `@edge` tests are left out on purpose (see [TEST_CATALOG.md](tests/TEST_CATALOG.md#where-each-test-runs)).

## 7. Watching tests and reading results

### 7.1 UI mode: the best way to see what a test does

```bash
npx playwright test --ui --project=chromium
```

1. A window opens. On the left you see `e2e` and `ui`. If you see only API tests and the screen stays blank, click the **›** arrow next to _Filter_, untick `api` and tick `chromium`. API tests have no browser, so there is nothing to show for them.
2. Click ▶ next to a test (for example `e2e › purchase-journey.spec.ts`).
3. When it finishes, click any step in the **Actions** list. The centre shows the page at that moment; **Before** and **After** compare the page around the action.
4. The tabs at the bottom show the **Network** calls, **Console** output, **Source** line and **Errors**.

### 7.2 The HTML report

```bash
npm run report
```

Opens the report of the last run in your browser. You can filter by passed, failed or flaky, search by ID or tag, and open a test to see its steps, errors, screenshots, video and trace. Annotations (`issue`, `infrastructure`) appear under the test title.

### 7.3 The trace viewer

A trace is a full recording of a test. Traces are recorded automatically for a retried failure, or for every test with `--trace on`. In the HTML report, open a test and click the **Trace** image; or open a file directly:

```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```

### 7.4 Result states

| State   | Meaning                                                                                                                                                                                   |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| passed  | The test did what it should.                                                                                                                                                              |
| failed  | An assertion failed or an error occurred. Open it in the report.                                                                                                                          |
| flaky   | Failed first, passed on a retry. On this site that is almost always a short outage; look for the `infrastructure` note.                                                                   |
| skipped | The site did not let this machine in, so nothing was tested. The reason is shown on the test (see [ADR-014](docs/DECISIONS.md#adr-014-skip-the-tests-when-the-site-refuses-the-machine)). |

## 8. Code quality checks

```bash
npm run lint          # ESLint: TypeScript rules + Playwright best practices
npm run typecheck     # TypeScript compiler in strict mode, no output files
npm run format:check  # Prettier: is every file formatted?
npm run format        # Prettier: format every file
npm run lint:fix      # ESLint: fix what can be fixed automatically
```

ESLint reports, among others: a missing `await` (the most common cause of flaky tests), `waitForTimeout`, `force: true` clicks and non-web-first assertions. CI runs all three checks before any test.

## 9. Project structure

```
playwright-e2e-framework/
├── .github/workflows/ci.yml   # CI: lint → 4 test shards → merged report → GitHub Pages
├── docs/
│   ├── PLAYWRIGHT_GLOSSARY.md # every Playwright term used, in plain words
│   ├── DECISIONS.md           # 15 architecture decision records
│   ├── BUG_REPORTS.md         # 16 defects found on the site
│   └── images/                # screenshots for this README
├── src/                       # framework code (README in every folder)
│   ├── api/                   # ApiClient, endpoints, zod schemas, API assertions
│   ├── components/            # Header, Footer, CartModal, CategorySidebar
│   ├── config/                # env.ts: validated settings; global-setup.ts: access check
│   ├── data/                  # JSON test data (validated), test card, upload file
│   ├── fixtures/              # access, api, network, pages, loggedInUser
│   ├── pages/                 # one page object per page
│   └── utils/                 # user factory, price parsing, form validation, block list, request log
├── tests/
│   ├── TEST_CATALOG.md        # every test, its ID, tags and purpose
│   ├── api/                   # 50 API tests
│   ├── e2e/                   # 2 customer journeys
│   └── ui/                    # 77 UI tests
├── playwright.config.ts       # projects, timeouts, retries, reporters
├── eslint.config.mjs          # lint rules
├── tsconfig.json              # TypeScript settings (strict)
├── .env.example               # settings template
├── .nvmrc                     # Node.js version (24)
└── package.json               # dependencies and npm scripts
```

| Folder guide                                         | Explains                                        |
| ---------------------------------------------------- | ----------------------------------------------- |
| [src/README.md](src/README.md)                       | Overview of the framework code                  |
| [src/pages/README.md](src/pages/README.md)           | Every page object, locator and method           |
| [src/components/README.md](src/components/README.md) | Header, Footer, CartModal, CategorySidebar      |
| [src/api/README.md](src/api/README.md)               | ApiClient methods, assertions, schemas          |
| [src/fixtures/README.md](src/fixtures/README.md)     | Every fixture and what it cleans up             |
| [src/data/README.md](src/data/README.md)             | Data files and how to add test data             |
| [src/utils/README.md](src/utils/README.md)           | Helper functions                                |
| [src/config/README.md](src/config/README.md)         | Settings and the access check                   |
| [tests/README.md](tests/README.md)                   | How specs are written; rules every test follows |
| [tests/TEST_CATALOG.md](tests/TEST_CATALOG.md)       | Every test, tags and annotations                |

## 10. Writing a new test

1. **Pick the file** for the feature (for example `tests/ui/cart.spec.ts`), or create `tests/ui/<feature>.spec.ts`.
2. **Import the right `test`:** `../../src/fixtures` for UI/E2E, `../../src/fixtures/api.fixture` for API.
3. **Give it the next ID and tags:**

   ```ts
   test(
     '[CART-13] removing all products shows the empty-cart message',
     { tag: ['@regression', '@edge'] },
     async ({ productsPage, cartPage }) => {
       // arrange, act, assert
     },
   );
   ```

4. **Use page objects, not selectors.** If an element is missing, add it to the page object in `src/pages` (with `getByRole` / `getByTestId` first).
5. **Create data through fixtures:** `apiUser`, `loggedInUser`, or `buildUser()` + `cleanupAccount()`.
6. **Assert with web-first assertions** (`await expect(locator).toBeVisible()`); never `waitForTimeout`.
7. **Run it a few times:** `npx playwright test --grep "CART-13" --repeat-each=5`.
8. **Run the quality checks:** `npm run lint && npm run typecheck && npm run format:check`.
9. **Add a row to [tests/TEST_CATALOG.md](tests/TEST_CATALOG.md).**

## 11. Continuous integration (GitHub Actions)

The workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main`, every pull request, manually (Actions → CI → Run workflow) and every night at 03:00 UTC.

```
static-checks ──► test (shard 1/4) ─┐
                  test (shard 2/4) ─┤
                  test (shard 3/4) ─┼──► report (merge) ──► deploy-report (GitHub Pages)
                  test (shard 4/4) ─┘
```

1. **static-checks:** `npm ci`, Prettier, ESLint, TypeScript. Tests only start if this passes.
2. **test:** the suite is split into 4 shards that run on 4 machines at once. npm packages and browsers are cached. In CI, failed tests are retried up to 2 times and a trace is recorded on the first retry. Each shard uploads a "blob" report. If the site refuses one of the machines, that shard's tests are skipped and the run shows a warning.
3. **report:** merges the 4 blob reports into one HTML report and uploads it as an artifact (Actions → run → Artifacts → `playwright-report`). The job fails if no shard could test anything.
4. **deploy-report:** on `main`, publishes the report to GitHub Pages, linked by the "latest report" badge.

**Running it in your own fork:**

1. In the fork, open the **Actions** tab and enable workflows.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Replace `nihattekiner` in the badge links at the top of this README with your GitHub user name.
4. Push to `main` and watch the run in the **Actions** tab.

No secrets are required.

## 12. Defects found

Exploring the site while writing the tests, and reading the Playwright traces, revealed 16 real defects. Each one is reproducible, documented in [docs/BUG_REPORTS.md](docs/BUG_REPORTS.md) and pinned by a test with an `issue` annotation. Severity reflects a real shop; this is a practice site.

| ID      | Defect                                                               | Severity |
| ------- | -------------------------------------------------------------------- | -------- |
| BUG-001 | API returns HTTP 200 for error responses                             | Medium   |
| BUG-002 | API serves JSON as `text/html`                                       | Low      |
| BUG-003 | No password policy; non-numeric phone numbers accepted               | High     |
| BUG-004 | Unsupported methods rejected in two different formats                | Low      |
| BUG-005 | Email lookup is case-sensitive; the same address can register twice  | Medium   |
| BUG-006 | Payment accepts invalid card data                                    | High     |
| BUG-007 | Request and response use different field names                       | Low      |
| BUG-008 | Web fonts loaded over HTTP, blocked as mixed content                 | Low      |
| BUG-009 | Checkout stylesheet returns 404                                      | Low      |
| BUG-010 | Cart accepts a negative quantity; the total becomes negative         | High     |
| BUG-011 | Empty or decimal quantity causes HTTP 500 without a message          | Medium   |
| BUG-012 | Checkout and payment open without login and with an empty cart       | Medium   |
| BUG-013 | Personal data can be read with only an email address                 | High     |
| BUG-014 | A recommended product shows its price instead of its name            | Low      |
| BUG-015 | Account API accepts an invalid email and an impossible birth date    | Medium   |
| BUG-016 | Contact, review and newsletter forms report success but send nothing | High     |

## 13. Troubleshooting

| Problem                                                                            | Cause and fix                                                                                                                                                            |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node` / `npx` is not recognized                                                   | Node.js is not installed or the terminal was opened before installing. Install Node 24 and reopen the terminal.                                                          |
| `node -v` shows an older version                                                   | Install 24 LTS, or run `nvm use 24`.                                                                                                                                     |
| Error "Executable doesn't exist" / browser not found                               | Browsers are not installed for this Playwright version: run `npx playwright install`.                                                                                    |
| PowerShell: "running scripts is disabled on this system"                           | Run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.                                                                                                         |
| A page shows "This website is under heavy load (queue full)" or "Error code 520"   | The public site is overloaded or down. This is not a test bug. Wait a few minutes, or run with `--retries=2`. The report adds an `infrastructure` note to such failures. |
| Many tests are "flaky"                                                             | Usually the same site outage. Check the `infrastructure` notes; run again later.                                                                                         |
| Every test is "skipped" and a warning says the site "does not let this machine in" | The site's bot protection refused your network. Nothing is wrong with the tests. Try again later.                                                                        |
| Product pictures show "picture not loaded in tests"                                | On purpose, to keep the load on the site low. Set `PRODUCT_IMAGES=true` to see the real ones.                                                                            |
| UI mode opens but the screen stays blank                                           | You are looking at API tests (no browser). Select the `chromium` project in the filter.                                                                                  |
| `npm ci` fails with a lock-file error                                              | Your `package.json` and `package-lock.json` differ. Discard local changes to them, or run `npm install` once.                                                            |
| Tests time out on a slow connection                                                | Run fewer tests at once: `--workers=1`.                                                                                                                                  |
| ESLint reports "Promises must be awaited"                                          | An `await` is missing before a Playwright call. Add it.                                                                                                                  |
| `git` is not recognized but GitHub Desktop works                                   | GitHub Desktop does not add git to the terminal. Install Git for Windows.                                                                                                |

## 14. Screenshots

| HTML report                                              | Trace viewer                                  |
| -------------------------------------------------------- | --------------------------------------------- |
| ![HTML report overview](docs/images/report-overview.png) | ![Trace viewer](docs/images/trace-viewer.png) |

## 15. Roadmap

- [ ] Visual regression with `toHaveScreenshot()` on key pages, with baselines generated in CI's Linux image
- [ ] Accessibility checks with `@axe-core/playwright` on the main user journeys
- [ ] Docker image based on the official Playwright image for reproducible local runs
- [ ] Authenticated `storageState` reuse for specs that do not test login itself
- [ ] Performance budget checks for the API (response time per endpoint)

## 16. License

[MIT](LICENSE) © Kazım Nihat Tekiner
