import data from '../../../content/journal/subjects.json'
import type { Locale } from '../utils/locale'

export type Subject = { id: string; pt: string; en: string }

export const SUBJECTS: readonly Subject[] = data

export const isSubject = (value: unknown): value is string =>
  typeof value === 'string' && SUBJECTS.some((subject) => subject.id === value)

export const subjectLabel = (id: string, locale: Locale): string =>
  SUBJECTS.find((subject) => subject.id === id)?.[locale] ?? id
