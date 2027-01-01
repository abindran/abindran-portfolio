import type { PluralText } from './format';

const postCount: PluralText = { one: '{count} post', other: '{count} posts' };

/** English text, which also defines the keys every other language must have. */
export const en = {
  'site.name': 'Abindran',
  'site.skipLink': 'Skip to content',
  'home.title': 'Abindran',
  'notFound.title': 'Page not found',
  'notFound.reason': 'The link may be old or mistyped.',
  'notFound.home': 'Go to the home page',
  'menu.label': 'Main',
  'menu.home': 'Home',
  'menu.blog': 'Blog',
  'theme.label': 'Theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.device': 'Device',
  'blog.title': 'Blog',
  'blog.categories': 'Categories',
  'blog.series': 'Series',
  'blog.posts': 'All posts',
  'blog.noPosts': 'No posts yet',
  'blog.postCount': postCount,
  'post.updated': 'Updated {date}',
  'post.seriesPlace': 'Part {position} of {count} in {series}',
  'post.seriesPosts': 'Other posts in the series',
  'post.previous': 'Previous in series',
  'post.next': 'Next in series',
};

/** The shape of every language's text. */
export type Dictionary = typeof en;
