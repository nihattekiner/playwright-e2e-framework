/**
 * WHAT THIS FILE IS
 * Page object for the second signup step, "Enter Account Information"
 * (/signup): title, password, birth date, name and address fields, phone, the
 * "Create Account" button and the "Account Created!" confirmation.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import type { UserAccount } from '../data/types';
import { BasePage } from './BasePage';

/** "Enter Account Information" form reached after the signup step on /login. */
export class SignupPage extends BasePage {
  protected readonly path = '/signup';

  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly days: Locator;
  readonly months: Locator;
  readonly years: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly company: Locator;
  readonly address: Locator;
  readonly address2: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly city: Locator;
  readonly zipcode: Locator;
  readonly mobileNumber: Locator;
  readonly createAccountButton: Locator;
  readonly accountCreated: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('name');
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.days = page.getByTestId('days');
    this.months = page.getByTestId('months');
    this.years = page.getByTestId('years');
    this.firstName = page.getByTestId('first_name');
    this.lastName = page.getByTestId('last_name');
    this.company = page.getByTestId('company');
    this.address = page.getByTestId('address');
    this.address2 = page.getByTestId('address2');
    this.country = page.getByTestId('country');
    this.state = page.getByTestId('state');
    this.city = page.getByTestId('city');
    this.zipcode = page.getByTestId('zipcode');
    this.mobileNumber = page.getByTestId('mobile_number');
    this.createAccountButton = page.getByTestId('create-account');
    this.accountCreated = page.getByTestId('account-created');
    this.continueButton = page.getByTestId('continue-button');
  }

  /** Fields the form marks with the HTML `required` attribute. */
  mandatoryFields(): Locator[] {
    return [
      this.name,
      this.password,
      this.firstName,
      this.lastName,
      this.address,
      this.country,
      this.state,
      this.city,
      this.zipcode,
      this.mobileNumber,
    ];
  }

  title(value: UserAccount['title']): Locator {
    return this.page.getByRole('radio', { name: `${value}.`, exact: true });
  }

  /**
   * Selects "Mr." or "Mrs.". The radio buttons are restyled by an old jQuery
   * plugin that draws its own element over the real input; in WebKit a direct
   * click on the input sometimes does not change its state. Clicking the
   * visible label text, as a user does, is reliable; the check is repeated
   * until the radio is really selected.
   */
  async chooseTitle(value: UserAccount['title']): Promise<void> {
    const radio = this.title(value);
    const label = this.page.locator('form').getByText(`${value}.`, { exact: true });
    await expect(async () => {
      await label.click();
      await expect(radio).toBeChecked({ timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
  }

  async fillAccountDetails(user: UserAccount): Promise<void> {
    await this.chooseTitle(user.title);
    await this.password.fill(user.password);
    await this.days.selectOption(user.birth_date);
    await this.months.selectOption(user.birth_month);
    await this.years.selectOption(user.birth_year);
    await this.firstName.fill(user.firstname);
    await this.lastName.fill(user.lastname);
    await this.company.fill(user.company);
    await this.address.fill(user.address1);
    await this.address2.fill(user.address2);
    await this.country.selectOption({ label: user.country });
    await this.state.fill(user.state);
    await this.city.fill(user.city);
    await this.zipcode.fill(user.zipcode);
    await this.mobileNumber.fill(user.mobile_number);
  }

  /** Fills only the required fields: no title, birth date, company or second address line. */
  async fillMandatoryOnly(user: UserAccount): Promise<void> {
    await this.password.fill(user.password);
    await this.firstName.fill(user.firstname);
    await this.lastName.fill(user.lastname);
    await this.address.fill(user.address1);
    await this.country.selectOption({ label: user.country });
    await this.state.fill(user.state);
    await this.city.fill(user.city);
    await this.zipcode.fill(user.zipcode);
    await this.mobileNumber.fill(user.mobile_number);
  }

  async createAccount(user: UserAccount): Promise<void> {
    await this.fillAccountDetails(user);
    await this.createAccountButton.click();
  }
}
