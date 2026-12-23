import { defineContentConfig, defineCollection } from '@nuxt/content'
import { resolve } from 'node:path'

export default defineContentConfig({
  collections: {
    skills: defineCollection({
      type: 'page',
      source: {
        cwd: resolve(process.cwd(), 'skills'),
        include: '**/SKILL.md',
        prefix: '/skills',
      },
    }),
    caseNotes: defineCollection({
      type: 'page',
      source: {
        cwd: resolve(process.cwd(), 'app/pages'),
        include: '**/index.md',
        prefix: '/case-notes',
      },
    }),
  },
})
