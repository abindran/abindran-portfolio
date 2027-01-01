import { expect, test } from './fixtures.ts';
import type { CmsPage, Collection } from './pages/cms-page.ts';
import { buildWith } from './project.ts';

const cover = 'tests/browser/content/posts/en/first-page/cover.png';
const post = 'src/content/posts/en/first/index.md';

const files = {
  [post]: '---\ntitle: First\ndescription: The first post.\npublishDate: 2026-01-01\ncategory: en/guides\nseries:\n  group: en/basics\n  order: 1\n---\n\nText.\n',
  'src/content/categories/en/guides.yml': 'title: Guides\ndescription: Step-by-step posts.\norder: 1\n',
  'src/content/categories/en/notes.yml': 'title: Notes\ndescription: Short posts.\norder: 2\n',
  'src/content/series/en/basics.yml': 'title: Basics\ndescription: The first steps.\n',
};

const groups = [
  { collection: 'Categories', title: 'Guides', path: 'src/content/categories/en/guides.yml' },
  { collection: 'Series', title: 'Basics', path: 'src/content/series/en/basics.yml' },
] as const satisfies { collection: Collection; title: string; path: string }[];

const fillPost = async (cmsPage: CmsPage, title: string): Promise<void> => {
  await cmsPage.startEntry('Posts');
  await cmsPage.fillField('Title', title);
  await cmsPage.fillField('Description', 'About the post.');
  await cmsPage.choose('Category', 'Notes');
  await cmsPage.writeText('Hello.');
};

test.describe('the forms', () => {
  test.beforeEach(async ({ cmsPage }) => {
    await cmsPage.open(files);
  });

  test('CMS-1: creates a post', async ({ cmsPage }) => {
    await fillPost(cmsPage, 'Second post');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toContainText('Second post');
    expect(await cmsPage.readText('src/content/posts/en/second-post/index.md')).toContain('title: Second post');
  });

  test('CMS-1: edits a post', async ({ cmsPage }) => {
    await cmsPage.openEntry('Posts', 'First');
    await cmsPage.fillField('Description', 'A better description.');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toBeVisible();
    expect(await cmsPage.readText(post)).toBe(files[post].replace('The first post.', 'A better description.'));
  });

  test('CMS-1: deletes a post', async ({ cmsPage }) => {
    await cmsPage.openEntry('Posts', 'First');
    await cmsPage.startDelete();
    await cmsPage.confirmDelete();
    await expect(cmsPage.deleteDialog).toBeHidden();
    await expect.poll(async () => cmsPage.readText(post)).toBeUndefined();
  });

  test('CMS-2: saves a post with only the required fields that the build accepts', async ({ cmsPage }) => {
    test.setTimeout(30_000);
    await fillPost(cmsPage, 'Second post');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toContainText('Second post');
    expect(buildWith(await cmsPage.readFiles())).toBeUndefined();
  });

  test('CMS-2: saves a post with every field that the build accepts', async ({ cmsPage }) => {
    test.setTimeout(30_000);
    await fillPost(cmsPage, 'Second post');
    await cmsPage.fillField('Updated date', '2026-12-30');
    await cmsPage.addPart('Cover image');
    await cmsPage.chooseImage(cover);
    await cmsPage.fillField('Alt text', 'A plain blue rectangle');
    await cmsPage.addPart('Series');
    await cmsPage.choose('Series', 'Basics');
    await cmsPage.fillField('Position', '2');
    await cmsPage.addTag('astro');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toContainText('Second post');

    const text = await cmsPage.readText('src/content/posts/en/second-post/index.md');

    for (const part of ['updatedDate: 2026-12-30', 'alt: A plain blue rectangle', 'group: en/basics', 'order: 2', '- astro']) {
      expect(text).toContain(part);
    }

    expect(buildWith(await cmsPage.readFiles())).toBeUndefined();
  });

  test('CMS-3: rejects a post with empty required fields', async ({ cmsPage }) => {
    await cmsPage.startEntry('Posts');
    await cmsPage.saveButton.click();

    for (const label of ['Title', 'Description', 'Category', 'Text']) {
      await expect(cmsPage.error(label)).toContainText('This field is required.');
    }

    expect((await cmsPage.readFiles()).size).toBe(Object.keys(files).length);
  });

  test('CMS-4: rejects a cover image without alt text', async ({ cmsPage }) => {
    await fillPost(cmsPage, 'Second post');
    await cmsPage.addPart('Cover image');
    await cmsPage.chooseImage(cover);
    await cmsPage.saveButton.click();
    await expect(cmsPage.error('Alt text')).toContainText('This field is required.');
    expect((await cmsPage.readFiles()).size).toBe(Object.keys(files).length);
  });

  for (const { collection, path, title } of [{ collection: 'Posts', path: post, title: 'First' } as const, ...groups]) {
    test(`CMS-5: keeps the address after a new title in ${collection}`, async ({ cmsPage }) => {
      await cmsPage.openEntry(collection, title);
      await cmsPage.fillField('Title', 'A new title');
      await cmsPage.saveButton.click();
      await expect(cmsPage.entries).toContainText('A new title');
      expect(await cmsPage.readText(path)).toContain('title: A new title');
      expect((await cmsPage.readFiles()).size).toBe(Object.keys(files).length);
    });
  }

  test('CMS-6: creates a category', async ({ cmsPage }) => {
    await cmsPage.startEntry('Categories');
    await cmsPage.fillField('Title', 'Deep dives');
    await cmsPage.fillField('Description', 'Long posts.');
    await cmsPage.fillField('Position', '3');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toContainText('Deep dives');
    expect(await cmsPage.readText('src/content/categories/en/deep-dives.yml')).toBe('title: Deep dives\ndescription: Long posts.\norder: 3\n');
  });

  test('CMS-6: creates a series', async ({ cmsPage }) => {
    await cmsPage.startEntry('Series');
    await cmsPage.fillField('Title', 'Build a site');
    await cmsPage.fillField('Description', 'From start to finish.');
    await cmsPage.saveButton.click();
    await expect(cmsPage.entries).toContainText('Build a site');
    expect(await cmsPage.readText('src/content/series/en/build-a-site.yml')).toBe('title: Build a site\ndescription: From start to finish.\n');
  });

  for (const { collection, path, title } of groups) {
    test(`CMS-6: edits an entry in ${collection}`, async ({ cmsPage }) => {
      await cmsPage.openEntry(collection, title);
      await cmsPage.fillField('Description', 'A better description.');
      await cmsPage.saveButton.click();
      await expect(cmsPage.entries).toBeVisible();
      expect(await cmsPage.readText(path)).toContain('description: A better description.');
    });

    test(`CMS-8: refuses to delete a used entry in ${collection}`, async ({ cmsPage }) => {
      await cmsPage.openEntry(collection, title);
      await cmsPage.startDelete();
      await expect(cmsPage.deleteDialog).toContainText('Posts › First');
      await expect(cmsPage.deleteButton).toBeDisabled();
    });
  }

  test('CMS-6: deletes an unused category', async ({ cmsPage }) => {
    await cmsPage.openEntry('Categories', 'Notes');
    await cmsPage.startDelete();
    await cmsPage.confirmDelete();
    await expect.poll(async () => cmsPage.readText('src/content/categories/en/notes.yml')).toBeUndefined();
  });

  test('CMS-7: offers only the existing categories and series', async ({ cmsPage }) => {
    await cmsPage.startEntry('Posts');
    await expect(cmsPage.choices('Category')).toHaveCount(2);
    await expect(cmsPage.choice('Category', 'Guides')).toBeVisible();
    await expect(cmsPage.choice('Category', 'Notes')).toBeVisible();
    await cmsPage.addPart('Series');
    await expect(cmsPage.choices('Series')).toHaveCount(1);
    await expect(cmsPage.choice('Series', 'Basics')).toBeVisible();
  });
});

test('CMS-22: offers the access token besides the sign-in with GitHub', async ({ cmsPage }) => {
  await cmsPage.goto();
  await expect(cmsPage.signInButton).toBeVisible();
  await expect(cmsPage.tokenButton).toBeVisible();
});

test('CMS-9: leaves out links to the CMS', async ({ sitePage }) => {
  for (const path of ['/', '/blog/', '/blog/first-page/', '/blog/categories/guides/', '/blog/series/build-a-site/']) {
    await sitePage.open(path);
    await expect(sitePage.siteName).toBeVisible();
    expect((await sitePage.readLinks()).filter((link) => link.includes('admin'))).toEqual([]);
  }
});

test('CMS-10: asks search engines not to list the CMS page', async ({ request }) => {
  const response = await request.get('/admin/');

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<meta name="robots" content="noindex" />');
});
