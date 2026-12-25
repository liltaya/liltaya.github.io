import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Engineering Notes. A note is published only when its author sets draft to false.
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(true),
    project: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { notes };
