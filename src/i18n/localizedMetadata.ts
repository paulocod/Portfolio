import type { Metadata } from 'next'
import { siteUrl } from '../utils/siteUrl'
import { buildAlternates } from './alternates'
import { requireLocale } from './requireLocale'
import { pageTitle, type TitleSpec } from './titles'

export const localizedMetadata = async (
  params: Promise<{ locale: string }>,
  path = '',
  title: TitleSpec,
): Promise<Metadata> => {
  const locale = requireLocale((await params).locale)
  const alternates = buildAlternates(siteUrl, locale, path)
  return { title: pageTitle(locale, title), alternates }
}
