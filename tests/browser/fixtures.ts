import { test as base } from '@playwright/test';
import { BlogPage } from './pages/blog-page.ts';
import { CmsPage } from './pages/cms-page.ts';
import { GroupPage } from './pages/group-page.ts';
import { NotFoundPage } from './pages/not-found-page.ts';
import { PostPage } from './pages/post-page.ts';
import { SitePage } from './pages/site-page.ts';

interface Pages {
  blogPage: BlogPage;
  cmsPage: CmsPage;
  groupPage: GroupPage;
  notFoundPage: NotFoundPage;
  postPage: PostPage;
  sitePage: SitePage;
}

/** The Playwright `test` function, which also gives each test the page objects it asks for. */
export const test = base.extend<Pages>({
  blogPage: async ({ page }, use) => {
    await use(new BlogPage(page));
  },
  cmsPage: async ({ page }, use) => {
    await use(new CmsPage(page));
  },
  groupPage: async ({ page }, use) => {
    await use(new GroupPage(page));
  },
  notFoundPage: async ({ page }, use) => {
    await use(new NotFoundPage(page));
  },
  postPage: async ({ page }, use) => {
    await use(new PostPage(page));
  },
  sitePage: async ({ page }, use) => {
    await use(new SitePage(page));
  },
});

export { expect } from '@playwright/test';
