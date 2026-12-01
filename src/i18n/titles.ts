import { createTranslator } from 'next-intl'
import { messages as catalogs } from '../messages'
import type { Locale } from './routing'

export const TITLE_KEYS = [
  'home',
  'about',
  'projects',
  'experience',
  'journal',
  'contact',
  'notFound',
  'case',
  'post',
] as const

export type TitleKey = (typeof TITLE_KEYS)[number]

export type TitleSpec =
  | { key: Exclude<TitleKey, 'case' | 'post'> }
  | { key: 'case'; slug: string }
  | { key: 'post'; title: string }

export const pageTitle = (locale: Locale, spec: TitleSpec): string => {
  const messages = catalogs[locale]
  const titles = createTranslator({ locale, messages, namespace: 'Titles' })
  if (spec.key === 'post') return titles('post', { title: spec.title })
  if (spec.key !== 'case') return titles(spec.key)
  const projects = createTranslator({ locale, messages, namespace: 'Projects.Items' })
  return titles('case', { project: projects(`${spec.slug}.title` as never) })
}
