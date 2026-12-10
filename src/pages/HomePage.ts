/**
 * WHAT THIS FILE IS
 * Page object for the home page (/). It only needs the shared parts (header,
 * footer) inherited from BasePage.
 */
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  protected readonly path = '/';
}
