import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { disciplineKeys } from './data/disciplines';

const discipline = z.enum(disciplineKeys);

/**
 * Video: `loop` es un MP4 corto sin audio para autoplay; `full` es la pieza completa
 * (.m3u8 HLS o .mp4). Ambos pueden ser rutas en /public o URLs del host de video.
 */
const video = z.object({
  loop: z.string().optional(),
  full: z.string().optional(),
});

/**
 * PROYECTOS — src/content/projects/<slug>/index.md
 * Las fotos van en la misma carpeta y se referencian como ./cover.jpg
 */
const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    const img = z.object({ src: image(), alt: z.string().default('') });
    const block = z.discriminatedUnion('type', [
      z.object({ type: z.literal('full'), image: img, caption: z.string().optional() }),
      z.object({ type: z.literal('pair'), images: z.tuple([img, img]), caption: z.string().optional() }),
      z.object({ type: z.literal('trio'), images: z.tuple([img, img, img]), caption: z.string().optional() }),
      z.object({ type: z.literal('video'), poster: image(), video: video.default({}), caption: z.string().optional(), vertical: z.boolean().default(false) }),
      z.object({ type: z.literal('text'), label: z.string().optional(), body: z.string() }),
      z.object({ type: z.literal('quote'), body: z.string(), cite: z.string().optional() }),
    ]);

    return z.object({
      title: z.string(),
      client: z.string(),
      year: z.number().int(),
      location: z.string().optional(),
      category: z.string(),
      role: z.string(),
      disciplines: z.array(discipline).min(1),
      summary: z.string(),
      cover: image(),
      coverAlt: z.string().default(''),
      heroVideo: video.optional(),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      draft: z.boolean().default(false),
      gallery: z.array(block).default([]),
      credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
      seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
    });
  },
});

/**
 * FOTOGRAFÍA — series en src/content/photography/<slug>/index.md
 */
const photography = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/photography' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      genre: z.enum(['wildlife', 'landscape', 'nature', 'commercial', 'portrait']),
      year: z.number().int(),
      location: z.string().optional(),
      summary: z.string().optional(),
      cover: image(),
      order: z.number().default(100),
      draft: z.boolean().default(false),
      photos: z.array(z.object({ src: image(), alt: z.string().default(''), caption: z.string().optional() })).min(1),
    }),
});

/**
 * MOTION — piezas de video en src/content/motion/<slug>/index.md
 */
const motion = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/motion' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string().optional(),
      year: z.number().int(),
      kind: z.enum(['reel', 'commercial', 'fpv', 'drone', 'short-form']),
      duration: z.string().optional(),
      vertical: z.boolean().default(false),
      poster: image(),
      video: video.default({}),
      project: z.string().optional(), // slug de un proyecto relacionado
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, photography, motion };
