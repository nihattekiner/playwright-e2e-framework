# src/utils: small helpers

## What this folder is for

Small functions that do one job and are used in several places.

## Method reference

| File                | Function / export                                | What it does                                                                                                    |
| ------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `userFactory.ts`    | `buildUser(overrides?)`                          | Returns a new fake user with a unique email. Pass fields to change, for example `buildUser({ password: 'a' })`. |
| `price.ts`          | `parsePrice('Rs. 1,500')`                        | Returns the number `1500`.                                                                                      |
| `formValidation.ts` | `validityFlag(field, 'valueMissing')`            | Returns `true` when a required field is empty.                                                                  |
| `formValidation.ts` | `validityFlag(field, 'typeMismatch')`            | Returns `true` when the value does not fit the field type, for example "abc" in an email field.                 |
| `blockList.ts`      | `BLOCKED_HOSTS`                                  | The ad and tracking websites blocked during UI tests.                                                           |
| `blockList.ts`      | `BLOCKED_HOSTS_PATTERN`                          | One regular expression matching all of them.                                                                    |
| `blockList.ts`      | `PRODUCT_PICTURE_PATTERN`, `PICTURE_PLACEHOLDER` | The address of product pictures, and the small image shown instead of them.                                     |
| `requestLog.ts`     | `recordSubmissions(page)`                        | Starts recording what the page sends to the shop and returns the list, for example `["POST /login"]`.           |
| `siteAccess.ts`     | `blockReason(status, body)`                      | Says how the site refused a request (`403` or its verification page), or `undefined` if it did not.             |

## Why form validation needs a helper

When a required field is empty, the **browser** stops the form and shows a small tooltip. Nothing reaches the server, so there is no message on the page to check. `validityFlag` reads the field's validity state instead. Use it with `expect.poll` so the check retries:

```ts
await expect.poll(() => validityFlag(loginPage.loginEmail, 'valueMissing')).toBe(true);
```

## Why some tests record requests

A page can show "Success!" without sending anything. The contact, review and newsletter forms of this site do exactly that (BUG-016). `recordSubmissions` makes the difference visible: start it after the page has loaded, use the form, then check the list.

```ts
const submissions = recordSubmissions(contactPage.page);
await contactPage.send(message);
await expect(contactPage.successMessage).toBeVisible();
expect(submissions).toEqual([]); // a working form would list "POST /contact_us"
```
