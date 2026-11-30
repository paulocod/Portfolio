import type { Metadata } from 'next'
import { siteUrl } from '../utils/siteUrl'
import { buildAlternates } from './alternates'
import { requireLocale } from './requireLocale'

export const localizedMetadata = async (
  params: Promise<{ locale: string }>,
  path = '',
): Promise<Metadata> => {
  const locale = requireLocale((await params).locale)
  return { alternates: buildAlternates(siteUrl, locale, path) }
}
