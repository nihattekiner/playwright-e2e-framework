/**
 * WHAT THIS FILE IS
 * Page object for the "Test Cases" page (/test_cases): the list of scenarios
 * that the site publishes for people who practise test automation.
 */
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /test_cases */
export class TestCasesPage extends BasePage {
  protected readonly path = '/test_cases';

  readonly heading: Locator;
  readonly scenarios: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Test Cases', exact: true });
    this.scenarios = page.getByRole('heading', { name: /^Test Case \d+:/ });
  }
}
