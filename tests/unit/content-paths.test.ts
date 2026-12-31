import { expect, test } from 'vitest';
import { isContentFolder } from '../../scripts/content-paths.ts';

test.each(['src/content/', 'src/content/posts/', 'src/content/categories/en/', 'src/content/series/en/'])('accepts the content folder %s', (path) => {
  expect(isContentFolder(path)).toBe(true);
});

test.each(['src/content/post/', 'src/content/posts/en/my-post/', 'src/content/posts/en/my-post/index.md', 'src/content/categories/en/guides.yml', 'src/contents/', 'src/loaders/'])('refuses %s', (path) => {
  expect(isContentFolder(path)).toBe(false);
});
