# src/config: settings

## What this folder is for

Settings that may differ between computers or environments (for example which website address to test) are not written in the code. They come from **environment variables**: locally from a `.env` file, in CI from the workflow.

`env.ts` reads them once, checks them with zod, fills in defaults, and exports one `env` object.

## Settings

| Variable   | Default                          | What it does                                                         |
| ---------- | -------------------------------- | -------------------------------------------------------------------- |
| `BASE_URL` | `https://automationexercise.com` | The website under test.                                              |
| `API_PATH` | `/api`                           | Path of the API, added to `BASE_URL`.                                |
| `SLOW_MO`  | `0`                              | Milliseconds to wait between browser actions, to watch a headed run. |
| `CI`       | not set                          | Set to `true` by GitHub Actions; turns on retries and CI reporters.  |

## Exported values

| Export         | Example value                        |
| -------------- | ------------------------------------ |
| `env.BASE_URL` | `https://automationexercise.com`     |
| `env.apiUrl`   | `https://automationexercise.com/api` |
| `env.SLOW_MO`  | `0`                                  |
| `env.CI`       | `false`                              |

To change a setting locally, copy `.env.example` to `.env` and edit it. `.env` is never committed.
