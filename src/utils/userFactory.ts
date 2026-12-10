/**
 * WHAT THIS FILE IS
 * Creates a realistic, unique fake user (name, email, address, phone...) with
 * the faker library. Every call returns a different user, so tests never clash
 * over the same email address.
 */
import { faker } from '@faker-js/faker';
import { SIGNUP_COUNTRIES, type UserAccount } from '../data/types';

/**
 * Builds a unique, valid user. The email embeds a timestamp and random suffix
 * so parallel workers and shards can never collide on the shared public site.
 */
export function buildUser(overrides: Partial<UserAccount> = {}): UserAccount {
  const firstname = faker.person.firstName();
  const lastname = faker.person.lastName();
  const birthdate = faker.date.birthdate({ mode: 'age', min: 18, max: 70 });
  const unique = `${Date.now()}${faker.string.alphanumeric({ length: 6, casing: 'lower' })}`;

  return {
    name: `${firstname} ${lastname}`,
    email: `pw.${unique}@example.com`,
    password: faker.internet.password({ length: 14, prefix: 'Pw1!' }),
    title: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    birth_date: String(birthdate.getDate()),
    birth_month: String(birthdate.getMonth() + 1),
    birth_year: String(birthdate.getFullYear()),
    firstname,
    lastname,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: faker.helpers.arrayElement(SIGNUP_COUNTRIES),
    zipcode: faker.location.zipCode('#####'),
    state: faker.location.state(),
    city: faker.location.city(),
    mobile_number: faker.string.numeric(10),
    ...overrides,
  };
}
