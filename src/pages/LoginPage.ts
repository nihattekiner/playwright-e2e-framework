/**
 * WHAT THIS FILE IS
 * Page object for /login. The page has two forms side by side:
 * "Login to your account" (email + password) and "New User Signup!" (name +
 * email), plus the error messages each form can show.
 */
import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../data/types';
import { BasePage } from './BasePage';

/** /login hosts both the "Login to your account" and "New User Signup!" forms. */
export class LoginPage extends BasePage {
  protected readonly path = '/login';

  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;

  readonly signupName: Locator;
  readonly signupEmail: Locator;
  readonly signupButton: Locator;
  readonly signupError: Locator;

  constructor(page: Page) {
    super(page);
    this.loginEmail = page.getByTestId('login-email');
    this.loginPassword = page.getByTestId('login-password');
    this.loginButton = page.getByTestId('login-button');
    this.loginError = page.getByText('Your email or password is incorrect!');

    this.signupName = page.getByTestId('signup-name');
    this.signupEmail = page.getByTestId('signup-email');
    this.signupButton = page.getByTestId('signup-button');
    this.signupError = page.getByText('Email Address already exist!');
  }

  async login({ email, password }: Credentials): Promise<void> {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await this.loginButton.click();
  }

  async startSignup(name: string, email: string): Promise<void> {
    await this.signupName.fill(name);
    await this.signupEmail.fill(email);
    await this.signupButton.click();
  }
}
