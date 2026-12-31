import type { Locator, Page } from '@playwright/test';
import { SitePage } from './site-page.ts';

/** The page of a category or a series, which lists its posts. */
export class GroupPage extends SitePage {
  readonly cover: Locator;
  readonly postTitles: Locator;

  constructor(page: Page) {
    super(page);
    this.cover = this.main.getByRole('img');
    this.postTitles = this.main.getByRole('listitem').getByRole('heading', { level: 2 });
  }

  async gotoCategory(slug: string): Promise<void> {
    await this.open(`/blog/categories/${slug}/`);
  }

  async gotoSeries(slug: string): Promise<void> {
    await this.open(`/blog/series/${slug}/`);
  }
}
