# src/pages: page objects

## What this folder is for

A **page object** is a class that represents one page of the website. It knows two things:

1. **Where things are** (locators): "the email field is the input with `data-qa="login-email"`".
2. **How to do things** (methods): "to log in, fill email, fill password, click Login".

Tests never search for buttons themselves. They call `loginPage.login(user)`. If the website changes the login button tomorrow, only `LoginPage.ts` changes, not every test that logs in. This pattern is called the **Page Object Model (POM)**.

Page objects **do not contain assertions** (`expect`). They only find and act; the test decides what is right or wrong.

## How a test gets a page object

Tests do not create page objects with `new`. They ask for them by name and the fixture in `src/fixtures/pages.fixture.ts` creates them:

```ts
test('example', async ({ loginPage, cartPage }) => {
  await loginPage.goto();
});
```

## Method reference

### BasePage.ts (parent of every page)

| Member      | What it does                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `header`    | The top navigation bar ([Header](../components/README.md#headerts)).                                                                                                      |
| `footer`    | The page footer with the newsletter box ([Footer](../components/README.md#footerts)).                                                                                     |
| `cartModal` | The "Added!" pop-up ([CartModal](../components/README.md#cartmodalts)).                                                                                                   |
| `page`      | The Playwright browser tab, for the rare cases a test needs it directly.                                                                                                  |
| `goto()`    | Opens this page's address and waits until the page and its scripts have loaded. If the site answers with a server error (5xx), it waits and tries again (2 s, 5 s, 10 s). |

### HomePage.ts: `/`

| Member                       | What it does                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `bannerText`                 | The text on the visible slide of the banner at the top.                                                    |
| `scrollUpButton`             | The arrow at the bottom right that scrolls back to the top.                                                |
| `recommendedCards`           | The product cards under "Recommended items".                                                               |
| `recommendedProducts()`      | Returns the id, name and price that each of these cards shows.                                             |
| `addRecommendedToCart(name)` | Waits until the card is on the visible slide, clicks **Add to cart** and waits until the site confirms it. |

### TestCasesPage.ts: `/test_cases`

| Member      | What it does                                           |
| ----------- | ------------------------------------------------------ |
| `heading`   | The heading "Test Cases".                              |
| `scenarios` | The published scenarios, "Test Case 1: ..." and so on. |

### LoginPage.ts: `/login`

| Member                                       | What it does                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------------- |
| `loginEmail`, `loginPassword`, `loginButton` | The "Login to your account" form.                                                      |
| `loginError`                                 | The message "Your email or password is incorrect!".                                    |
| `signupName`, `signupEmail`, `signupButton`  | The "New User Signup!" form.                                                           |
| `signupError`                                | The message "Email Address already exist!".                                            |
| `login({ email, password })`                 | Fills the login form and clicks **Login**.                                             |
| `startSignup(name, email)`                   | Fills the signup form and clicks **Signup**, which opens the account information page. |

### SignupPage.ts: `/signup` ("Enter Account Information")

| Member                                                                                                           | What it does                                                                                         |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `name`, `email`                                                                                                  | Name and email, pre-filled from the first step (email is locked).                                    |
| `password`, `days`, `months`, `years`                                                                            | Password and birth date drop-downs.                                                                  |
| `firstName`, `lastName`, `company`, `address`, `address2`, `country`, `state`, `city`, `zipcode`, `mobileNumber` | Address and contact fields.                                                                          |
| `createAccountButton`                                                                                            | The **Create Account** button.                                                                       |
| `accountCreated`                                                                                                 | The confirmation "Account Created!".                                                                 |
| `continueButton`                                                                                                 | The **Continue** button after creation.                                                              |
| `title('Mr' \| 'Mrs')`                                                                                           | Returns the radio button for the given title.                                                        |
| `chooseTitle('Mr' \| 'Mrs')`                                                                                     | Selects the title by clicking its label, and repeats until it is really selected (needed in WebKit). |
| `mandatoryFields()`                                                                                              | Returns all fields that the form marks as required.                                                  |
| `fillAccountDetails(user)`                                                                                       | Fills every field, optional ones included.                                                           |
| `fillMandatoryOnly(user)`                                                                                        | Fills only the required fields.                                                                      |
| `createAccount(user)`                                                                                            | Fills every field and clicks **Create Account**.                                                     |

### ProductsPage.ts: `/products`

| Member                        | What it does                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sidebar`                     | The category and brand menu ([CategorySidebar](../components/README.md#categorysidebarts)).                                                      |
| `searchInput`, `searchButton` | The search box and its magnifier button.                                                                                                         |
| `productCards`                | All product cards in the grid; `toHaveCount()` on it counts products.                                                                            |
| `gridTitle(text)`             | The heading above the grid, for example "All Products" or "Searched Products".                                                                   |
| `card(name)`                  | The card of one product.                                                                                                                         |
| `search(term)`                | Types the term and clicks the magnifier.                                                                                                         |
| `addToCart(name)`             | Clicks **Add to cart** on that product's card and waits until the site confirms it (repeats the click if the site answered with a server error). |
| `openProduct(name)`           | Clicks **View Product** on that card.                                                                                                            |

### ProductDetailPage.ts: `/product_details/{id}`

| Member                                                            | What it does                                                                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `name`, `category`, `price`, `availability`, `condition`, `brand` | The product information block.                                                                                                       |
| `quantity`, `addToCartButton`                                     | The quantity box and the **Add to cart** button.                                                                                     |
| `reviewName`, `reviewEmail`, `reviewText`, `reviewSubmit`         | The "Write Your Review" form.                                                                                                        |
| `reviewThanks`                                                    | The message "Thank you for your review.".                                                                                            |
| `gotoProduct(id)`                                                 | Opens the page of the product with this id.                                                                                          |
| `addToCart(quantity)`                                             | Sets the quantity, clicks **Add to cart** and waits until the site confirms it.                                                      |
| `submitQuantity(text)`                                            | Clicks **Add to cart** once with this exact text as the quantity and returns the HTTP status. For quantities the shop should refuse. |
| `writeReview(name, email, text)`                                  | Fills the review form and clicks **Submit**.                                                                                         |

### CartPage.ts: `/view_cart`

| Member                               | What it does                                                              |
| ------------------------------------ | ------------------------------------------------------------------------- |
| `rows`                               | All product rows in the cart.                                             |
| `emptyCartMessage`                   | The text "Cart is empty!".                                                |
| `proceedToCheckout`                  | The **Proceed To Checkout** button.                                       |
| `checkoutModal`, `registerLoginLink` | The pop-up shown to guests at checkout and its **Register / Login** link. |
| `row(name)`                          | One product row with `price`, `quantity`, `total` and `deleteButton`.     |

### CheckoutPage.ts: `/checkout`

| Member                              | What it does                                           |
| ----------------------------------- | ------------------------------------------------------ |
| `deliveryAddress`, `billingAddress` | The two address boxes.                                 |
| `orderRows`                         | The products in the order summary.                     |
| `totalAmount`                       | The "Total Amount" value at the bottom of the summary. |
| `comment`                           | The order comment box.                                 |
| `placeOrderLink`                    | The **Place Order** button.                            |
| `placeOrder(comment)`               | Writes the comment and clicks **Place Order**.         |

### PaymentPage.ts: `/payment` and `/payment_done`

| Member                                                         | What it does                                                           |
| -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `nameOnCard`, `cardNumber`, `cvc`, `expiryMonth`, `expiryYear` | The card fields.                                                       |
| `payButton`                                                    | The **Pay and Confirm Order** button.                                  |
| `orderPlaced`, `confirmationMessage`                           | "Order Placed!" and "Congratulations! Your order has been confirmed!". |
| `downloadInvoiceLink`                                          | The **Download Invoice** link.                                         |
| `pay(card)`                                                    | Fills the card fields and clicks **Pay and Confirm Order**.            |
| `downloadInvoice()`                                            | Clicks **Download Invoice** and returns the downloaded file.           |

### ContactPage.ts: `/contact_us`

| Member                                              | What it does                                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `name`, `email`, `subject`, `message`, `attachment` | The form fields and the file-upload field.                                                            |
| `submitButton`, `successMessage`                    | The **Submit** button and the success text.                                                           |
| `send(contact)`                                     | Fills everything, attaches the file, accepts the browser's "Press OK to proceed!" pop-up and submits. |

### DeleteAccountPage.ts: `/delete_account`

| Member           | What it does                         |
| ---------------- | ------------------------------------ |
| `accountDeleted` | The confirmation "Account Deleted!". |
| `continueButton` | The **Continue** button.             |

## Adding a new page object

1. Create `src/pages/MyPage.ts` with `class MyPage extends BasePage` and a `path`.
2. Add its locators in the constructor; prefer `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`.
3. Add it to `src/fixtures/pages.fixture.ts` so tests can ask for `myPage`.
