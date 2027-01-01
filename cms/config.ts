import type { CmsConfig, EntryCollection, Field } from '@sveltia/cms';
import { defaultLocale } from '../src/i18n/locales.ts';

const title: Field = { name: 'title', label: 'Title', widget: 'string' };
const description: Field = { name: 'description', label: 'Description', widget: 'text' };
const order: Field = { name: 'order', label: 'Position', widget: 'number', value_type: 'int', min: 1 };
const date = { widget: 'datetime', type: 'date', format: 'YYYY-MM-DD' } as const;

const cover: Field = {
  name: 'cover',
  label: 'Cover image',
  widget: 'object',
  required: false,
  fields: [
    { name: 'image', label: 'Image', widget: 'image', choose_url: false },
    { name: 'alt', label: 'Alt text', widget: 'string', hint: 'Describe the image for people who cannot see it.' },
  ],
};

const createGroupField = (name: string, label: string, collection: string): Field => ({
  name,
  label,
  widget: 'relation',
  collection,
  value_field: `${defaultLocale}/{{slug}}`,
  display_fields: ['title'],
  search_fields: ['title'],
});

const createCollection = (name: string, label: string, singular: string): Omit<EntryCollection, 'fields'> => ({
  name,
  label,
  label_singular: singular,
  folder: `src/content/${name}/${defaultLocale}`,
  media_folder: '',
  public_folder: '',
  create: true,
  slug: { template: '{{title}}', editable: ['create'] },
});

/** Creates the CMS configuration, whose forms match the collections in `src/content.config.ts`. Only the live site can use the sign-in service, so the CMS offers it only there. */
export const createConfig = (isLive: boolean): CmsConfig => ({
  load_config_file: false,
  app_title: 'Content editor',
  backend: { name: 'github', repo: 'abindran/abindran-portfolio', branch: 'main', base_url: 'https://abindran.com', auth_methods: isLive ? ['oauth', 'token'] : ['token'], squash_merges: true },
  publish_mode: { type: 'preview', allow_incomplete_drafts: false },
  media_folder: 'public',
  public_folder: '/',
  media_libraries: {
    default: { config: { folders: ['entry'], slugify_filename: true } },
    stock_assets: false,
    image_creation: false,
  },
  output: { omit_empty_optional_fields: true },
  collections: [
    {
      ...createCollection('posts', 'Posts', 'Post'),
      path: '{{slug}}/index',
      fields: [title, description, { ...date, name: 'publishDate', label: 'Publish date', default: '{{now}}' }, { ...date, name: 'updatedDate', label: 'Updated date', required: false }, cover, createGroupField('category', 'Category', 'categories'), { name: 'series', label: 'Series', widget: 'object', required: false, fields: [createGroupField('group', 'Series', 'series'), order] }, { name: 'tags', label: 'Tags', widget: 'list', required: false }, { name: 'body', label: 'Text', widget: 'markdown' }],
    },
    { ...createCollection('categories', 'Categories', 'Category'), extension: 'yml', format: 'yaml', fields: [title, description, order] },
    { ...createCollection('series', 'Series', 'Series'), extension: 'yml', format: 'yaml', fields: [title, description, cover] },
  ],
});
