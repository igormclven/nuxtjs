import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

const docsSchema = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number(),
})

export default defineContentConfig({
  collections: {
    docs_es: defineCollection({
      type: 'page',
      source: { include: 'es/**', prefix: '' },
      schema: docsSchema,
    }),
    docs_en: defineCollection({
      type: 'page',
      source: { include: 'en/**', prefix: '' },
      schema: docsSchema,
    }),
  },
})
