# src/components: reusable page parts

## What this folder is for

Some parts of the website appear on many pages: the menu at the top, the footer, the "Added!" pop-up, the category menu. Instead of describing them again in every page object, each one is described **once** here, and page objects include it.

For example, every page object has `header`, so any test can write `cartPage.header.logout()` or `homePage.header.openCart()`.

## Method reference

### Header.ts

| Member                                                                                      | What it does                                                |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `homeLink`, `productsLink`, `cartLink`, `signupLoginLink`, `testCasesLink`, `contactUsLink` | The menu links.                                             |
| `logoutLink`, `deleteAccountLink`                                                           | Only visible after login.                                   |
| `loggedInAs`                                                                                | The text "Logged in as {name}"; proves a user is logged in. |
| `openCart()`                                                                                | Clicks **Cart**.                                            |
| `logout()`                                                                                  | Clicks **Logout**.                                          |

### Footer.ts

| Member                | What it does                                                        |
| --------------------- | ------------------------------------------------------------------- |
| `subscriptionHeading` | The heading "Subscription"; it is at the very bottom of every page. |
| `subscriptionEmail`   | The email field of the "Subscription" box.                          |
| `subscribeButton`     | The arrow button next to it.                                        |
| `subscribeSuccess`    | The message "You have been successfully subscribed!".               |
| `subscribe(email)`    | Scrolls to the box, types the email and clicks the arrow.           |

### CartModal.ts

| Member                                   | What it does                                                         |
| ---------------------------------------- | -------------------------------------------------------------------- |
| `root`                                   | The whole pop-up.                                                    |
| `title`                                  | The text "Added!".                                                   |
| `continueShoppingButton`, `viewCartLink` | The two choices.                                                     |
| `continueShopping()`                     | Clicks **Continue Shopping** and waits until the pop-up is gone.     |
| `viewCart()`                             | Clicks **View Cart** and waits until the cart page has fully loaded. |

### CategorySidebar.ts

| Member                   | What it does                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `categories`, `brands`   | The two menu blocks.                                                                                                                                                       |
| `openCategory(top, sub)` | Opens a main category, waits until its panel has finished sliding open, clicks a sub-category and waits for the category page, for example `openCategory('Men', 'Jeans')`. |
| `brandLink(brand)`       | The brand's link, which also shows its product count, for example "(6) Polo".                                                                                              |
| `openBrand(brand)`       | Clicks a brand.                                                                                                                                                            |
