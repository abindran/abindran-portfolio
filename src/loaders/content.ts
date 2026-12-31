import { globSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { glob, type Loader } from 'astro/loaders';
import { checkPosts, contentFolder, createEntryId, toId, type GroupCollection } from './checks';

const createLoader = (collection: string, pattern: string): Loader => glob({ base: `./${contentFolder}/${collection}`, pattern, generateId: ({ entry }): string => createEntryId(collection, entry) });

const listGroups = (root: URL, collection: GroupCollection): Set<string> => new Set(globSync('**/*.yml', { cwd: fileURLToPath(new URL(`${contentFolder}/${collection}/`, root)) }).map((file) => toId(file.replaceAll('\\', '/'))));

/** Loads the YAML files of a group collection, with ids such as `en/guides`. */
export const createGroupLoader = (collection: GroupCollection): Loader => createLoader(collection, '**/*.yml');

/** Loads the Markdown posts, with ids such as `en/my-post`, and checks the groups they use. */
export const createPostLoader = (): Loader => {
  const loader = createLoader('posts', '**/*.md');

  return {
    name: 'post-loader',
    load: async (context): Promise<void> => {
      await loader.load(context);
      checkPosts(context.store.values(), { categories: listGroups(context.config.root, 'categories'), series: listGroups(context.config.root, 'series') });
    },
  };
};
