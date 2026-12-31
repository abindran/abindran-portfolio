import { describe, expect, test } from 'vitest';
import { checkPosts, createEntryId, type PostEntry } from '../../src/loaders/checks';

const groups = { categories: new Set(['en/guides', 'ta/guides']), series: new Set(['en/basics', 'en/advanced', 'ta/basics']) };

const createPost = (id: string, category: string, series?: { group: string; order: number }): PostEntry => ({ id, data: { category: { id: category }, series: series === undefined ? undefined : { group: { id: series.group }, order: series.order } } });

describe('createEntryId', () => {
  test.each([
    { entry: 'en/first/index.md', id: 'en/first' },
    { entry: 'en/first.md', id: 'en/first' },
    { entry: 'en/guides.yml', id: 'en/guides' },
  ])('turns $entry into $id', ({ entry, id }) => {
    expect(createEntryId('posts', entry)).toBe(id);
  });

  test.each(['first.md', 'en.md', 'fr/first.md'])('BLOG-5: rejects %s, which is outside a language folder', (entry) => {
    expect(() => createEntryId('posts', entry)).toThrow(`src/content/posts/${entry} must be inside a language folder: en.`);
  });
});

describe('checkPosts', () => {
  test('BLOG-1: accepts posts with valid groups', () => {
    const posts = [createPost('en/a', 'en/guides'), createPost('en/b', 'en/guides', { group: 'en/basics', order: 1 }), createPost('en/c', 'en/guides', { group: 'en/basics', order: 2 }), createPost('en/d', 'en/guides', { group: 'en/advanced', order: 1 })];

    expect(() => {
      checkPosts(posts, groups);
    }).not.toThrow();
  });

  test.each([
    { name: 'BLOG-2: rejects a missing category', posts: [createPost('en/a', 'en/nope')], message: 'Post "en/a" uses "en/nope", but src/content/categories/en/nope.yml does not exist.' },
    { name: 'BLOG-2: rejects a missing series', posts: [createPost('en/a', 'en/guides', { group: 'en/nope', order: 1 })], message: 'Post "en/a" uses "en/nope", but src/content/series/en/nope.yml does not exist.' },
    { name: 'BLOG-3: rejects a category in another language', posts: [createPost('en/a', 'ta/guides')], message: 'Post "en/a" uses "ta/guides" from categories, which is in another language.' },
    { name: 'BLOG-3: rejects a series in another language', posts: [createPost('en/a', 'en/guides', { group: 'ta/basics', order: 1 })], message: 'Post "en/a" uses "ta/basics" from series, which is in another language.' },
    { name: 'BLOG-4: rejects a repeated position in a series', posts: [createPost('en/a', 'en/guides', { group: 'en/basics', order: 1 }), createPost('en/b', 'en/guides', { group: 'en/basics', order: 1 })], message: 'Posts "en/a" and "en/b" both have order 1 in the series "en/basics".' },
  ])('$name', ({ posts, message }) => {
    expect(() => {
      checkPosts(posts, groups);
    }).toThrow(message);
  });
});
