/**
 * WHAT THIS FILE IS
 * TypeScript types for the test data: what a user account, login
 * credentials and a payment card look like. They let the editor autocomplete
 * fields and let TypeScript catch typos.
 */
/**
 * A user exactly as the createAccount / updateAccount endpoints expect it.
 * Field names mirror the API's form parameters on purpose, so the object can be
 * sent as-is and reused by the UI signup form.
 */
export interface UserAccount {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birth_date: string;
  birth_month: string;
  birth_year: string;
  firstname: string;
  lastname: string;
  company: string;
  address1: string;
  address2: string;
  country: SignupCountry;
  zipcode: string;
  state: string;
  city: string;
  mobile_number: string;
}

/** Countries offered by the signup form's dropdown. */
export const SIGNUP_COUNTRIES = [
  'India',
  'United States',
  'Canada',
  'Australia',
  'Israel',
  'New Zealand',
  'Singapore',
] as const;

export type SignupCountry = (typeof SIGNUP_COUNTRIES)[number];

export interface Credentials {
  email: string;
  password: string;
}

export interface PaymentCard {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}
