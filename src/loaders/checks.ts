import { z } from 'astro/zod';
import { locales } from '../i18n/locales';

/** A collection whose entries group posts. */
export type GroupCollection = 'categories' | 'series';

/** A loaded post, before its groups are checked. */
export interface PostEntry {
  id: string;
  data: Record<string, unknown>;
}

/** The folder that holds every collection, relative to the project root. */
export const contentFolder = 'src/content';

const groupReference = z.object({ id: z.string() });
const groupedPost = z.object({ category: groupReference, series: z.object({ group: groupReference, order: z.number() }).optional() });

const readLocale = (id: string): string => id.split('/')[0] ?? '';

/** Turns a content file path into an entry id, as in `en/my-post` for `en/my-post/index.md`. */
export const toId = (file: string): string => file.replace(/(?:\/index)?\.\w+$/, '');

/** Creates the id of a content file, given its path inside the collection. It fails if the file is outside a language folder. */
export const createEntryId = (collection: string, entry: string): string => {
  if (!entry.includes('/') || !locales.some((locale) => locale === readLocale(entry))) {
    throw new Error(`${contentFolder}/${collection}/${entry} must be inside a language folder: ${locales.join(', ')}.`);
  }

  return toId(entry);
};

const checkGroup = (postId: string, groupId: string, collection: GroupCollection, groups: Set<string>): void => {
  if (!groups.has(groupId)) {
    throw new Error(`Post "${postId}" uses "${groupId}", but ${contentFolder}/${collection}/${groupId}.yml does not exist.`);
  }

  if (readLocale(postId) !== readLocale(groupId)) {
    throw new Error(`Post "${postId}" uses "${groupId}" from ${collection}, which is in another language.`);
  }
};

/** Fails if a post uses a group that is missing or in another language, or if two posts share a position in a series. */
export const checkPosts = (posts: PostEntry[], groups: Record<GroupCollection, Set<string>>): void => {
  const positions = new Map<string, string>();

  for (const { id, data } of posts) {
    const { category, series } = groupedPost.parse(data);

    checkGroup(id, category.id, 'categories', groups.categories);

    if (series !== undefined) {
      const { group, order } = series;
      const position = `${group.id}#${String(order)}`;
      const otherId = positions.get(position);

      checkGroup(id, group.id, 'series', groups.series);

      if (otherId !== undefined) {
        throw new Error(`Posts "${otherId}" and "${id}" both have order ${String(order)} in the series "${group.id}".`);
      }

      positions.set(position, id);
    }
  }
};
