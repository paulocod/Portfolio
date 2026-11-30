import { createTranslator } from 'next-intl'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import type { Locale } from './routing'

export const TITLE_KEYS = [
  'home',
  'about',
  'projects',
  'experience',
  'lab',
  'contact',
  'notFound',
  'case',
] as const

export type TitleKey = (typeof TITLE_KEYS)[number]

export interface TitleSpec {
  key: TitleKey
  slug?: string
}

const catalogs = { pt, en }

export const pageTitle = (
  locale: Locale,
  key: TitleKey,
  options: { slug?: string } = {},
): string => {
  const messages = catalogs[locale]
  const titles = createTranslator({ locale, messages, namespace: 'Titles' })
  if (key !== 'case') return titles(key)
  const projects = createTranslator({ locale, messages, namespace: 'Projects.Items' })
  return titles('case', { project: projects(`${options.slug}.title` as never) })
}
