import type { Locator, Page } from '@playwright/test';
import { SitePage } from './site-page.ts';

/** The blog page, with the categories, the series, and every post. */
export class BlogPage extends SitePage {
  readonly categoryLinks: Locator;
  readonly seriesTitles: Locator;
  readonly postTitles: Locator;
  readonly posts: Locator;

  constructor(page: Page) {
    super(page);
    const posts = this.main.getByRole('region', { name: 'All posts' });

    this.categoryLinks = this.main.getByRole('navigation', { name: 'Categories' }).getByRole('link');
    this.seriesTitles = this.main.getByRole('region', { name: 'Series' }).getByRole('heading', { level: 3 });
    this.postTitles = posts.getByRole('heading', { level: 3 });
    this.posts = posts.getByRole('listitem');
  }

  async goto(): Promise<void> {
    await this.open('/blog/');
  }
}
