import { expect, test } from './fixtures.ts';
import { SimulatedGitHub } from './github.ts';
import type { CmsPage } from './pages/cms-page.ts';

const post = 'src/content/posts/en/first/index.md';
const cover = 'tests/browser/content/posts/en/first-page/cover.png';
const newDescription = 'A better description.';

const files = {
  [post]: '---\ntitle: First\ndescription: The first post.\npublishDate: 2026-01-01\ncategory: en/guides\n---\n\nText.\n',
  'src/content/categories/en/guides.yml': 'title: Guides\ndescription: Step-by-step posts.\norder: 1\n',
  'src/content/series/en/basics.yml': 'title: Basics\ndescription: The first steps.\n',
};

const entries = [
  { branch: 'cms/posts/first', collection: 'Posts', path: post, title: 'First' },
  { branch: 'cms/categories/guides', collection: 'Categories', path: 'src/content/categories/en/guides.yml', title: 'Guides' },
  { branch: 'cms/series/basics', collection: 'Series', path: 'src/content/series/en/basics.yml', title: 'Basics' },
] as const;

test.describe.configure({ timeout: 30_000 });

const changePost = async (cmsPage: CmsPage): Promise<void> => {
  await cmsPage.openEntry('Posts', 'First');
  await cmsPage.fillField('Description', newDescription);
  await cmsPage.saveDraftButton.click();
  await cmsPage.openDrafts();
  await expect(cmsPage.drafts).toContainText('First');
};

for (const { branch, collection, path, title } of entries) {
  test(`CMS-11: keeps a change in ${collection} as a draft`, async ({ cmsPage }) => {
    const github = new SimulatedGitHub(files);

    await cmsPage.signIn(github);
    await cmsPage.openEntry(collection, title);
    await cmsPage.fillField('Description', newDescription);
    await cmsPage.saveDraftButton.click();
    await expect.poll(() => github.listDrafts()).toEqual([branch]);
    expect(github.readText(path, branch)).toContain(newDescription);
    expect(github.readText(path)).toBe(files[path]);
  });
}

test('CMS-11: refuses a draft with empty required fields', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files);

  await cmsPage.signIn(github);
  await cmsPage.startEntry('Posts');
  await cmsPage.fillField('Title', 'Second post');
  await cmsPage.saveDraftButton.click();
  await expect(cmsPage.error('Description')).toContainText('This field is required.');
  expect(github.listDrafts()).toEqual([]);
});

test('CMS-12: opens a draft from the list', async ({ cmsPage }) => {
  await cmsPage.signIn(new SimulatedGitHub(files));
  await changePost(cmsPage);
  await cmsPage.openDraft('First');
  await expect(cmsPage.fieldInput('Description')).toHaveValue(newDescription);
});

test('CMS-12: lists all drafts and discards one', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files);

  await cmsPage.signIn(github);
  await changePost(cmsPage);
  await cmsPage.startEntryFromDrafts('Categories');
  await cmsPage.fillField('Title', 'Notes');
  await cmsPage.fillField('Description', 'Short posts.');
  await cmsPage.fillField('Position', '2');
  await cmsPage.saveDraftButton.click();
  await cmsPage.openDrafts();
  await expect(cmsPage.draftItems()).toHaveCount(2);
  await cmsPage.discardNewDraft('Notes');
  await expect.poll(() => github.listDrafts()).toEqual(['cms/posts/first']);
  await expect(cmsPage.draftItems()).toHaveCount(1);
});

test('CMS-13: keeps the published version after discarding changes', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files);

  await cmsPage.signIn(github);
  await changePost(cmsPage);
  await cmsPage.discardDraft('First');
  await expect.poll(() => github.listDrafts()).toEqual([]);
  expect(github.readText(post)).toBe(files[post]);
});

test('CMS-14: saves to the files on this computer without a draft', async ({ cmsPage }) => {
  await cmsPage.open(files);
  await cmsPage.openEntry('Posts', 'First');
  await cmsPage.fillField('Description', newDescription);
  await cmsPage.saveButton.click();
  await expect(cmsPage.entries).toBeVisible();
  await expect(cmsPage.draftsTab()).toHaveCount(0);
  expect(await cmsPage.readText(post)).toContain(newDescription);
});

test('CMS-15: publishes a new post with its cover image', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files);

  await cmsPage.signIn(github);
  await cmsPage.startEntry('Posts');
  await cmsPage.fillField('Title', 'Second post');
  await cmsPage.fillField('Description', 'About the post.');
  await cmsPage.choose('Category', 'Guides');
  await cmsPage.writeText('Hello.');
  await cmsPage.addPart('Cover image');
  await cmsPage.chooseImage(cover);
  await cmsPage.fillField('Alt text', 'A plain blue rectangle');
  await cmsPage.saveDraftButton.click();
  await cmsPage.openDrafts();
  await cmsPage.publishDraft('Second post');
  await expect.poll(() => github.listDrafts()).toEqual([]);
  expect(github.readText('src/content/posts/en/second-post/index.md')).toContain('title: Second post');
  expect(github.readText('src/content/posts/en/second-post/cover.png')).toBeDefined();
  expect(github.readText(post)).toBe(files[post]);
});

test('CMS-15: publishes once the running checks pass', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files, 'PENDING');

  await cmsPage.signIn(github);
  await changePost(cmsPage);
  await cmsPage.publishDraft('First');
  await expect.poll(() => github.hasWaitingMerge()).toBe(true);
  expect(github.readText(post)).toBe(files[post]);
  github.finishChecks('SUCCESS');
  expect(github.readText(post)).toContain(newDescription);
});

test('CMS-16: keeps a draft whose checks fail', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files, 'FAILURE');

  await cmsPage.signIn(github);
  await changePost(cmsPage);
  await cmsPage.publishDraft('First');
  await expect(cmsPage.message.filter({ hasText: 'Couldn’t publish the entry.' })).toBeVisible();
  expect(github.readText(post)).toBe(files[post]);
  await expect(cmsPage.drafts).toContainText('First');
});

test('CMS-17: keeps a deleted post until the deletion is confirmed', async ({ cmsPage }) => {
  const github = new SimulatedGitHub(files);

  await cmsPage.signIn(github);
  await cmsPage.openEntry('Posts', 'First');
  await cmsPage.startDelete();
  await cmsPage.confirmDelete();
  await cmsPage.openDrafts();
  await expect(cmsPage.deletions).toContainText('First');
  expect(github.readText(post)).toBe(files[post]);
  await cmsPage.publishDeletion('First');
  await expect.poll(() => github.readText(post)).toBeUndefined();
});
