import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Si agregás un campo acá, agregalo también en public/admin/config.yml
const articulos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articulos' }),
  schema: z.object({
    titulo: z.string(),
    fecha: z.coerce.date(),
    idioma: z.enum(['es', 'en']).default('es'),
    resumen: z.string(),
    imagen: z.string().optional(),
    imagenAlt: z.string().optional(),
    borrador: z.boolean().default(false),
  }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string(),
    orden: z.number(),
    imagen: z.string(),
    imagenAlt: z.string(),
    tecnologias: z.string(),
    enlaces: z.array(z.object({ texto: z.string(), url: z.string() })).default([]),
  }),
});

export const collections = { articulos, proyectos };
