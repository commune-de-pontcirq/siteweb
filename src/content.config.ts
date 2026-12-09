import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected a YYYY-MM-DD date');

// One Markdown file per event in src/content/actualites/; the body is the full text.
// src/data/actualites.ts also checks at build time that ids are unique, that
// association anchors match a card on /vie-locale and that images exist.
const actualites = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/actualites' }),
  schema: z
    .object({
      id: z.number().int().positive(),
      date: isoDate,
      endDate: isoDate.optional(),
      /** Start time, `HH:MM` (24h). Omit for multi-day events with several times. */
      time: z.string().regex(/^\d{2}:\d{2}$/, 'Expected a HH:MM time').optional(),
      /** End time, `HH:MM` (24h), on `endDate` if set, else on `date`. Needs `time`. */
      endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Expected a HH:MM time').optional(),
      /** Place of the event, e.g. « Salle communale de Pontcirq ». */
      lieu: z.string().min(1).optional(),
      title: z.string().min(1),
      excerpt: z.string().min(1),
      /** File name of an image in src/assets/actualites/, e.g. `contes-2026.jpg` */
      image: z
        .string()
        .regex(/^[^/]+$/, 'Expected a file name in src/assets/actualites/, e.g. "contes-2026.jpg"')
        .optional(),
      /** Text alternative of `image` on the event page; defaults to the title. Describe what the image shows. */
      imageAlt: z.string().min(1).optional(),
      associations: z
        .array(
          z.object({
            name: z.string().min(1),
            anchor: z.string().regex(/^assoc-[a-z0-9-]+$/, 'Expected assoc-<slug>'),
          }),
        )
        .optional(),
    })
    .refine((a) => !a.endDate || a.endDate >= a.date, {
      message: 'endDate must be on or after date',
      path: ['endDate'],
    })
    .refine((a) => !a.endTime || a.time, { message: 'endTime needs a time', path: ['endTime'] })
    .refine((a) => !a.endTime || !a.time || a.endDate || a.endTime > a.time, {
      message: 'endTime must be after time',
      path: ['endTime'],
    }),
});

export const collections = { actualites };
