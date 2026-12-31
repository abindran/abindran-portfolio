import type { Locator, Page } from '@playwright/test';
import { SitePage } from './site-page.ts';

/** The page of a single post. */
export class PostPage extends SitePage {
  readonly cover: Locator;
  readonly code: Locator;
  readonly publishDate: Locator;
  readonly updatedDate: Locator;
  readonly previousLink: Locator;
  readonly nextLink: Locator;
  readonly seriesLink: Locator;

  constructor(page: Page) {
    super(page);
    this.cover = this.main.getByRole('img');
    this.code = this.main.getByRole('code');
    this.publishDate = this.main.getByRole('time');
    this.updatedDate = this.main.getByText('Updated');
    this.previousLink = this.main.getByRole('link', { name: 'Previous in series' });
    this.nextLink = this.main.getByRole('link', { name: 'Next in series' });
    this.seriesLink = this.main.getByRole('link', { name: 'Part' });
  }

  async goto(slug: string): Promise<void> {
    await this.open(`/blog/${slug}/`);
  }
}
