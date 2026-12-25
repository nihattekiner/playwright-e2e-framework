# src: the framework code

This folder holds everything the tests **use**, but no tests. The tests themselves are in [`tests/`](../tests).

Think of it as a toolbox. Tests should read like a short story ("log in, add a product, check the total"). The details of _how_ to click a button or call an API live here, in one place, so a change on the website is fixed once and not in 50 tests.

| Folder                      | What is inside                                              | In one sentence                                                                            |
| --------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [`api/`](api)               | ApiClient, endpoint names, response schemas, API assertions | Talks to the site's REST API.                                                              |
| [`components/`](components) | Header, Footer, CartModal, CategorySidebar                  | Pieces of the page that appear on many pages.                                              |
| [`config/`](config)         | `env.ts`, `global-setup.ts`                                 | Reads and validates the settings (`.env`); checks once that the site lets this machine in. |
| [`data/`](data)             | JSON data files, test card, upload file, types              | The input data of the tests.                                                               |
| [`fixtures/`](fixtures)     | Playwright fixtures                                         | Prepares things before each test and cleans up after it.                                   |
| [`pages/`](pages)           | One page object per page of the site                        | Knows where everything is on a page and how to use it.                                     |
| [`utils/`](utils)           | Small helpers                                               | Fake-user generator, price parsing, form validation, block list, request log.              |

New to Playwright terms such as _locator_, _fixture_ or _web-first assertion_? See [`docs/PLAYWRIGHT_GLOSSARY.md`](../docs/PLAYWRIGHT_GLOSSARY.md).
