import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { expect, test, type TestContext } from 'vitest';

type OnTestFinished = TestContext['onTestFinished'];

const run = promisify(execFile);
const postFile = 'src/content/posts/en/first/index.md';
const validPost = ['title: First', 'description: The first post.', 'publishDate: 2026-01-01', 'category: en/guides', 'series:', '  group: en/basics', '  order: 1'];

const validFiles: Record<string, string> = {
  'astro.config.mjs': "export default { cacheDir: './cache' };",
  'src/content/categories/en/guides.yml': 'title: Guides\ndescription: Step-by-step posts.\norder: 1\n',
  'src/content/series/en/basics.yml': 'title: Basics\ndescription: The first steps.\n',
};

const toMarkdown = (fields: string[]): string => `---\n${fields.join('\n')}\n---\n\nText.\n`;

const createProject = (onTestFinished: OnTestFinished, files: Record<string, string>): string => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'content-sync-')));

  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true });
  });
  symlinkSync(resolve('node_modules'), join(root, 'node_modules'));

  for (const path of ['src/content.config.ts', 'src/i18n', 'src/loaders']) {
    cpSync(path, join(root, path), { recursive: true });
  }

  for (const [path, text] of Object.entries({ ...validFiles, ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }

  return root;
};

const sync = async (onTestFinished: OnTestFinished, files: Record<string, string>): Promise<string> => {
  const root = createProject(onTestFinished, files);

  await run(resolve('node_modules/.bin/astro'), ['sync', '--root', root]);

  return readFileSync(join(root, 'cache/data-store.json'), 'utf8');
};

test.concurrent('BLOG-1: loads valid content', { timeout: 30_000 }, async ({ onTestFinished }) => {
  const store = await sync(onTestFinished, { [postFile]: toMarkdown(validPost) });

  expect(store).toContain('en/first');
  expect(store).toContain('en/guides');
  expect(store).toContain('en/basics');
});

test.concurrent.for([
  { name: 'BLOG-2: rejects a missing category', fields: validPost.map((field) => field.replace('en/guides', 'en/nope')), message: 'src/content/categories/en/nope.yml does not exist' },
  { name: 'BLOG-2: rejects a missing series', fields: validPost.map((field) => field.replace('en/basics', 'en/nope')), message: 'src/content/series/en/nope.yml does not exist' },
  { name: 'BLOG-6: rejects a missing category field', fields: validPost.filter((field) => !field.startsWith('category')), message: 'category' },
  { name: 'BLOG-6: rejects a series without an order', fields: validPost.slice(0, -1), message: 'series.order' },
  { name: 'BLOG-6: rejects an unknown field', fields: [...validPost, 'slug: other'], message: 'Unrecognized key: "slug"' },
  { name: 'BLOG-6: rejects an empty date', fields: [...validPost, 'updatedDate:'], message: 'updatedDate' },
  { name: 'BLOG-7: rejects a cover without alt text', fields: [...validPost, 'cover:', '  image: ./cover.png'], message: 'cover.alt' },
])('$name', { timeout: 30_000 }, async ({ fields, message }, { onTestFinished }) => {
  await expect(sync(onTestFinished, { [postFile]: toMarkdown(fields) })).rejects.toThrow(message);
});

test.concurrent('BLOG-5: rejects a post outside a language folder', { timeout: 30_000 }, async ({ onTestFinished }) => {
  await expect(sync(onTestFinished, { [postFile]: toMarkdown(validPost), 'src/content/posts/loose.md': toMarkdown(validPost) })).rejects.toThrow('must be inside a language folder');
});
