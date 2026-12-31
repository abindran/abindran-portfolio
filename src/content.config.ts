import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { createGroupLoader, createPostLoader } from './loaders/content';

const text = z.string().trim().min(1);
const date = z.union([z.date(), z.iso.date().transform((value) => new Date(value))]);

const cover = z.strictObject({ alt: text });

const posts = defineCollection({
  loader: createPostLoader(),
  schema: ({ image }) =>
    z.strictObject({
      title: text,
      description: text,
      publishDate: date,
      updatedDate: date.optional(),
      cover: cover.extend({ image: image() }).optional(),
      category: reference('categories'),
      series: z.strictObject({ group: reference('series'), order: z.int().positive() }).optional(),
      tags: z.array(text).default([]),
    }),
});

const categories = defineCollection({
  loader: createGroupLoader('categories'),
  schema: z.strictObject({ title: text, description: text, order: z.int().positive() }),
});

const series = defineCollection({
  loader: createGroupLoader('series'),
  schema: ({ image }) => z.strictObject({ title: text, description: text, cover: cover.extend({ image: image() }).optional() }),
});

/** The blog content: posts, and the categories and series that group them. */
export const collections = { posts, categories, series };
