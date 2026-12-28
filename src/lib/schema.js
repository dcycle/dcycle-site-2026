import { z } from 'astro/zod'

// Plain text which exists in each language.
export const translated = z.object({
  fr: z.string(),
  en: z.string(),
})
