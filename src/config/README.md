# src/config: settings and start-up

## What this folder is for

Settings that may differ between computers or environments (for example which website address to test) are not written in the code. They come from **environment variables**: locally from a `.env` file, in CI from the workflow.

`env.ts` reads them once, checks them with zod, fills in defaults, and exports one `env` object.

`global-setup.ts` runs once before the first test. It asks the site for one small API answer. If the site's bot protection refuses this machine three times in a row, every test is skipped with that reason (see [ADR-014](../../docs/DECISIONS.md#adr-014-skip-the-tests-when-the-site-refuses-the-machine)).

## Settings

| Variable         | Default                          | What it does                                                                 |
| ---------------- | -------------------------------- | ---------------------------------------------------------------------------- |
| `BASE_URL`       | `https://automationexercise.com` | The website under test.                                                      |
| `API_PATH`       | `/api`                           | Path of the API, added to `BASE_URL`.                                        |
| `SLOW_MO`        | `0`                              | Milliseconds to wait between browser actions, to watch a headed run.         |
| `PRODUCT_IMAGES` | `false`                          | `true` loads the real product pictures in UI tests instead of a placeholder. |
| `CI`             | not set                          | Set to `true` by GitHub Actions; turns on retries and CI reporters.          |

## Exported values

| Export               | Example value                        |
| -------------------- | ------------------------------------ |
| `env.BASE_URL`       | `https://automationexercise.com`     |
| `env.apiUrl`         | `https://automationexercise.com/api` |
| `env.SLOW_MO`        | `0`                                  |
| `env.PRODUCT_IMAGES` | `false`                              |
| `env.CI`             | `false`                              |

To change a setting locally, copy `.env.example` to `.env` and edit it. `.env` is never committed.
