import { expect, test } from './fixtures.ts';

test.describe('the blog page', () => {
  test.beforeEach(async ({ blogPage }) => {
    await blogPage.goto();
  });

  test('BLOG-8: lists every post', async ({ blogPage }) => {
    await expect(blogPage.posts).toHaveCount(4);
  });

  test('BLOG-9: lists the newest post first', async ({ blogPage }) => {
    await expect(blogPage.postTitles).toHaveText(['Project setup', 'Wide code note', 'Page styles', 'First page']);
  });

  test('BLOG-17: shows every series that has posts', async ({ blogPage }) => {
    await expect(blogPage.seriesTitles).toHaveText(['Build a site']);
  });

  test('BLOG-19: links to every category that has posts', async ({ blogPage }) => {
    await expect(blogPage.categoryLinks).toHaveText(['Guides', 'Notes']);
    await blogPage.categoryLinks.first().click();
    await expect(blogPage.heading).toHaveText('Guides');
  });
});

test.describe('the page of a category', () => {
  test('BLOG-12: lists only its own posts, newest first', async ({ groupPage }) => {
    await groupPage.gotoCategory('guides');
    await expect(groupPage.heading).toHaveText('Guides');
    await expect(groupPage.postTitles).toHaveText(['Project setup', 'Page styles', 'First page']);
  });

  test('BLOG-14: is missing for a category without posts', async ({ page }) => {
    const response = await page.goto('/blog/categories/empty-category/');

    expect(response?.status()).toBe(404);
  });
});

test.describe('the page of a series', () => {
  test('BLOG-13: lists only its own posts, in series order', async ({ groupPage }) => {
    await groupPage.gotoSeries('build-a-site');
    await expect(groupPage.heading).toHaveText('Build a site');
    await expect(groupPage.postTitles).toHaveText(['Project setup', 'First page', 'Page styles']);
  });

  test('BLOG-14: is missing for a series without posts', async ({ page }) => {
    const response = await page.goto('/blog/series/empty-series/');

    expect(response?.status()).toBe(404);
  });

  test('BLOG-21: shows the cover image with its alt text', async ({ groupPage }) => {
    await groupPage.gotoSeries('build-a-site');
    await expect(groupPage.cover).toBeVisible();
    await expect(groupPage.cover).toHaveAttribute('alt', 'A plain orange rectangle');
  });
});

test.describe('the page of a post', () => {
  test('BLOG-10: shows the title, publish date, and text', async ({ postPage }) => {
    await postPage.goto('wide-code-note');
    await expect(postPage.heading).toHaveText('Wide code note');
    await expect(postPage.publishDate).toHaveText('Feb 15, 2026');
    await expect(postPage.main).toContainText('A line of code:');
  });

  test('BLOG-11: shows the cover image with its alt text', async ({ postPage }) => {
    await postPage.goto('first-page');
    await expect(postPage.cover).toBeVisible();
    await expect(postPage.cover).toHaveAttribute('alt', 'A plain blue rectangle');
  });

  test('BLOG-11: shows no image without a cover', async ({ postPage }) => {
    await postPage.goto('page-styles');
    await expect(postPage.heading).toHaveText('Page styles');
    await expect(postPage.cover).toBeHidden();
  });

  test('BLOG-20: shows the updated date', async ({ postPage }) => {
    await postPage.goto('first-page');
    await expect(postPage.updatedDate).toHaveText('Updated Feb 5, 2026');
  });

  test('BLOG-20: shows no updated date for a post without one', async ({ postPage }) => {
    await postPage.goto('page-styles');
    await expect(postPage.heading).toHaveText('Page styles');
    await expect(postPage.updatedDate).toBeHidden();
  });

  test('BLOG-18: links to the series and shows the position in it', async ({ postPage }) => {
    await postPage.goto('first-page');
    await expect(postPage.seriesLink).toHaveText('Part 2 of 3 in Build a site');
    await postPage.seriesLink.click();
    await expect(postPage.heading).toHaveText('Build a site');
  });

  test('BLOG-15: links to the previous and next posts of the series', async ({ postPage }) => {
    await postPage.goto('first-page');
    await expect(postPage.previousLink).toContainText('Project setup');
    await expect(postPage.nextLink).toContainText('Page styles');
    await postPage.nextLink.click();
    await expect(postPage.heading).toHaveText('Page styles');
  });

  test('BLOG-15: has no previous link on the first post of a series', async ({ postPage }) => {
    await postPage.goto('project-setup');
    await expect(postPage.nextLink).toBeVisible();
    await expect(postPage.previousLink).toBeHidden();
  });

  test('BLOG-15: has no next link on the last post of a series', async ({ postPage }) => {
    await postPage.goto('page-styles');
    await expect(postPage.previousLink).toBeVisible();
    await expect(postPage.nextLink).toBeHidden();
  });

  test('has no series links without a series', async ({ postPage }) => {
    await postPage.goto('wide-code-note');
    await expect(postPage.heading).toHaveText('Wide code note');
    await expect(postPage.seriesLink).toBeHidden();
    await expect(postPage.previousLink).toBeHidden();
    await expect(postPage.nextLink).toBeHidden();
  });

  test('keeps wide code inside the screen', async ({ page, postPage }) => {
    await postPage.goto('wide-code-note');
    await expect(postPage.code).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
