import { createTranslator } from 'next-intl'
import { messages as catalogs } from '@/messages'
import type { Locale } from './routing'

export const TITLE_KEYS = [
  'home',
  'about',
  'projects',
  'experience',
  'journal',
  'contact',
  'aiPolicy',
  'notFound',
  'post',
] as const

export type TitleKey = (typeof TITLE_KEYS)[number]

export type TitleSpec = { key: Exclude<TitleKey, 'post'> } | { key: 'post'; title: string }

export const pageTitle = (locale: Locale, spec: TitleSpec): string => {
  const messages = catalogs[locale]
  const titles = createTranslator({ locale, messages, namespace: 'Titles' })
  if (spec.key === 'post') return titles('post', { title: spec.title })
  return titles(spec.key)
}
