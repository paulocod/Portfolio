import { defineRouting } from 'next-intl/routing'
import { LOCALES, type Locale } from '@/lib/utils/locale'

export type { Locale }

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: 'en',
  localePrefix: 'always',
  alternateLinks: false,
})

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (routing.locales as readonly string[]).includes(value)
