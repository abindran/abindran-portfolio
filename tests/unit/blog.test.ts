import { describe, expect, test, vi } from 'vitest';
import { getBlogPaths, getGroupUrl, getPostUrl, getSeriesPlace, loadBlog } from '../../src/blog';

interface Entry {
  id: string;
  data: Record<string, unknown>;
}

const createPost = (id: string, day: number, category: string, series?: { id: string; order: number }): Entry => ({ id, data: { publishDate: new Date(Date.UTC(2026, 0, day)), category: { id: category }, ...(series === undefined ? {} : { series: { group: { id: series.id }, order: series.order } }) } });

const entries = vi.hoisted((): Record<string, Entry[]> => ({}));

vi.mock('astro:content', () => ({ getCollection: async (name: string, filter: (entry: Entry) => boolean): Promise<Entry[]> => Promise.resolve((entries[name] ?? []).filter(filter)) }));
vi.mock('astro:i18n', () => ({ getRelativeLocaleUrl: (locale: string, path: string): string => `${locale}:${path}` }));

Object.assign(entries, {
  posts: [createPost('en/second', 2, 'en/guides', { id: 'en/old', order: 2 }), createPost('en/first', 3, 'en/guides', { id: 'en/old', order: 1 }), createPost('en/third', 1, 'en/guides', { id: 'en/old', order: 3 }), createPost('en/b-note', 9, 'en/notes'), createPost('en/a-note', 9, 'en/notes', { id: 'en/new', order: 1 }), createPost('ta/other', 10, 'ta/guides')],
  categories: [
    { id: 'en/notes', data: { order: 2 } },
    { id: 'en/guides', data: { order: 1 } },
    { id: 'en/empty', data: { order: 3 } },
    { id: 'ta/guides', data: { order: 1 } },
  ],
  series: [
    { id: 'en/old', data: {} },
    { id: 'en/empty', data: {} },
    { id: 'en/new', data: {} },
  ],
});

const getIds = (items: { id: string }[]): string[] => items.map(({ id }) => id);

const findPlace = async (id: string): Promise<{ next: string | undefined; position: number | undefined; previous: string | undefined; series: string | undefined }> => {
  const blog = await loadBlog('en');
  const place = blog.posts.filter((post) => post.id === id).map((post) => getSeriesPlace(blog, post))[0];

  return { next: place?.next?.id, position: place?.position, previous: place?.previous?.id, series: place?.series.id };
};

describe('loadBlog', () => {
  test('sorts the posts of the language by date and then by id', async () => {
    expect(getIds((await loadBlog('en')).posts)).toEqual(['en/a-note', 'en/b-note', 'en/first', 'en/second', 'en/third']);
  });

  test('sorts the categories by their order and leaves out empty ones', async () => {
    const { categories } = await loadBlog('en');

    expect(getIds(categories)).toEqual(['en/guides', 'en/notes']);
    expect(categories.map(({ posts }) => getIds(posts))).toEqual([
      ['en/first', 'en/second', 'en/third'],
      ['en/a-note', 'en/b-note'],
    ]);
  });

  test('starts with the series that has the newest post and leaves out empty ones', async () => {
    const { series } = await loadBlog('en');

    expect(getIds(series)).toEqual(['en/new', 'en/old']);
    expect(series.map(({ posts }) => getIds(posts))).toEqual([['en/a-note'], ['en/first', 'en/second', 'en/third']]);
  });
});

describe('getSeriesPlace', () => {
  test.each([
    { id: 'en/first', position: 1, previous: undefined, next: 'en/second' },
    { id: 'en/second', position: 2, previous: 'en/first', next: 'en/third' },
    { id: 'en/third', position: 3, previous: 'en/second', next: undefined },
  ])('finds the neighbors of "$id"', async ({ id, next, position, previous }) => {
    expect(await findPlace(id)).toEqual({ next, position, previous, series: 'en/old' });
  });

  test('finds nothing for a post without a series', async () => {
    expect(await findPlace('en/b-note')).toEqual({ next: undefined, position: undefined, previous: undefined, series: undefined });
  });
});

describe('the links and routes', () => {
  test('leaves the language folder out of the address', () => {
    expect(getPostUrl('en', 'en/first')).toBe('en:blog/first');
    expect(getGroupUrl('en', 'series', 'en/old')).toBe('en:blog/series/old');
  });

  test('creates one route for each entry', async () => {
    const paths = await getBlogPaths(({ categories }) => categories);

    expect(paths.map(({ params, props }) => ({ params, id: props.entry.id }))).toEqual([
      { params: { locale: undefined, slug: 'guides' }, id: 'en/guides' },
      { params: { locale: undefined, slug: 'notes' }, id: 'en/notes' },
    ]);
  });
});
