import type { Metadata } from 'next'
import { siteUrl } from '@/lib/utils/siteUrl'
import { messages } from '@/messages'
import { buildAlternates, localizedUrl } from './alternates'
import { pageDescription } from './descriptions'
import { JOURNAL_FEED } from './knownRoutes'
import { requireLocale } from './requireLocale'
import { type Locale, routing } from './routing'
import { pageTitle, type TitleSpec } from './titles'

export const OG_LOCALE: Readonly<Record<Locale, string>> = { pt: 'pt_BR', en: 'en_US' }

export type ArticleMetadata = { publishedTime: string; modifiedTime?: string; authors: string[] }

export type MetadataOptions = { description?: string; article?: ArticleMetadata }

export const localizedMetadata = async (
  params: Promise<{ locale: string }>,
  path = '',
  title: TitleSpec,
  options: MetadataOptions = {},
): Promise<Metadata> => {
  const locale = requireLocale((await params).locale)
  const { canonical, languages } = buildAlternates(siteUrl, locale, path)
  const text = pageTitle(locale, title)
  const description = options.description ?? pageDescription(locale, title)
  const feed = {
    url: localizedUrl(siteUrl, locale, `/journal/${JOURNAL_FEED}`),
    title: pageTitle(locale, { key: 'journal' }),
  }
  const shared = {
    siteName: messages[locale].Seo.SiteName,
    title: text,
    description,
    url: canonical,
    locale: OG_LOCALE[locale],
    alternateLocale: routing.locales
      .filter((item) => item !== locale)
      .map((item) => OG_LOCALE[item]),
  }
  const images = options.article
    ? {}
    : {
        images: [
          {
            url: localizedUrl(siteUrl, locale, '/opengraph-image'),
            width: 1200,
            height: 630,
            alt: messages[locale].Seo.Og.Alt,
            type: 'image/png',
          },
        ],
      }
  return {
    title: text,
    description,
    alternates: { canonical, languages, types: { 'application/rss+xml': [feed] } },
    openGraph: options.article
      ? { ...shared, type: 'article', ...options.article }
      : { ...shared, type: 'website', ...images },
    twitter: { card: 'summary_large_image', title: text, description, ...images },
  }
}
