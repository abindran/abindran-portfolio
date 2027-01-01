import type { Locator, Page, Response } from '@playwright/test';
import { SitePage } from './site-page.ts';

/** The page for an address that does not exist. */
export class NotFoundPage extends SitePage {
  readonly homeLink: Locator;

  constructor(page: Page) {
    super(page);
    this.homeLink = this.main.getByRole('link', { name: 'Go to the home page' });
  }

  async goto(): Promise<Response | null> {
    return this.page.goto('/blog/missing/');
  }
}
