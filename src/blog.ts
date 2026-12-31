import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { getLocalePaths, type LocalePath } from './i18n';
import type { Locale } from './i18n/locales';

/** A blog post. */
export type Post = CollectionEntry<'posts'>;

/** A category or series together with its posts. */
export interface PostGroup<Collection extends 'categories' | 'series'> {
  id: string;
  data: CollectionEntry<Collection>['data'];
  posts: Post[];
}

/** The posts of one language, and the groups that have at least one of them. */
export interface Blog {
  posts: Post[];
  categories: PostGroup<'categories'>[];
  series: PostGroup<'series'>[];
}

/** Where a post stands in its series. */
export interface SeriesPlace {
  series: PostGroup<'series'>;
  position: number;
  previous: Post | undefined;
  next: Post | undefined;
}

/** A route generated for one blog entry in one locale. */
export interface BlogPath<Entry> {
  params: LocalePath['params'] & { slug: string };
  props: LocalePath['props'] & { blog: Blog; entry: Entry };
}

const compareNewest = (first: Post, second: Post): number => second.data.publishDate.valueOf() - first.data.publishDate.valueOf() || first.id.localeCompare(second.id);

const getOrder = (post: Post): number => post.data.series?.order ?? 0;

const getLatestDate = ({ posts }: PostGroup<'series'>): number => Math.max(...posts.map(({ data }) => data.publishDate.valueOf()));

const hasPosts = ({ posts }: { posts: Post[] }): boolean => posts.length > 0;

/** Loads the blog of one language. Posts and series start with the newest, categories follow their `order`, and the posts of a series are in series order. */
export const loadBlog = async (locale: Locale): Promise<Blog> => {
  const isInLocale = ({ id }: { id: string }): boolean => id.startsWith(`${locale}/`);
  const [allPosts, allCategories, allSeries] = await Promise.all([getCollection('posts', isInLocale), getCollection('categories', isInLocale), getCollection('series', isInLocale)]);
  const posts = allPosts.toSorted(compareNewest);

  return {
    posts,
    categories: allCategories
      .toSorted((first, second) => first.data.order - second.data.order)
      .map(({ data, id }) => ({ id, data, posts: posts.filter((post) => post.data.category.id === id) }))
      .filter(hasPosts),
    series: allSeries
      .map(({ data, id }) => ({ id, data, posts: posts.filter((post) => post.data.series?.group.id === id).toSorted((first, second) => getOrder(first) - getOrder(second)) }))
      .filter(hasPosts)
      .toSorted((first, second) => getLatestDate(second) - getLatestDate(first)),
  };
};

/** Finds the place of a post in its series, if it has one. */
export const getSeriesPlace = ({ series }: Blog, { id }: Post): SeriesPlace | undefined => {
  const group = series.find(({ posts }) => posts.some((post) => post.id === id));

  if (group === undefined) {
    return undefined;
  }

  const index = group.posts.findIndex((post) => post.id === id);

  return { series: group, position: index + 1, previous: index === 0 ? undefined : group.posts[index - 1], next: group.posts[index + 1] };
};

const getSlug = (id: string): string => id.slice(id.indexOf('/') + 1);

/** Links to the page of a post. */
export const getPostUrl = (locale: Locale, id: string): string => getRelativeLocaleUrl(locale, `blog/${getSlug(id)}`);

/** Links to the page of a category or series. */
export const getGroupUrl = (locale: Locale, collection: 'categories' | 'series', id: string): string => getRelativeLocaleUrl(locale, `blog/${collection}/${getSlug(id)}`);

/** Generates one route for each of the given entries in every locale. Use it in the `getStaticPaths` of a blog page. */
export const getBlogPaths = async <Entry extends { id: string }>(listEntries: (blog: Blog) => Entry[]): Promise<BlogPath<Entry>[]> => {
  const paths = getLocalePaths().map(async ({ params, props }) => {
    const blog = await loadBlog(props.locale);

    return listEntries(blog).map((entry) => ({ params: { ...params, slug: getSlug(entry.id) }, props: { ...props, blog, entry } }));
  });

  return (await Promise.all(paths)).flat();
};
