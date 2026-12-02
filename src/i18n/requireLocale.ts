import { notFound } from 'next/navigation'
import { isLocale, type Locale } from './routing'

export const requireLocale = (value: unknown): Locale => {
  if (!isLocale(value)) notFound()
  return value
}
