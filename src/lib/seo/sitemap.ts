import type { MetadataRoute } from 'next'
import type { PostSummary } from '@/lib/content/journalPost'
import { buildAlternates } from '@/lib/i18n/alternates'
import { routing } from '@/lib/i18n/routing'
import { notAfterToday } from './notAfterToday'

const PAGES = ['', '/sobre', '/projetos', '/experiencia', '/contato', '/journal']

const entriesFor = (siteUrl: string, path: string, lastModified?: string): MetadataRoute.Sitemap =>
  routing.locales.map((locale) => {
    const { canonical, languages } = buildAlternates(siteUrl, locale, path)
    return { url: canonical, ...(lastModified && { lastModified }), alternates: { languages } }
  })

export const buildSitemap = (
  siteUrl: string,
  caseSlugs: readonly string[],
  posts: readonly PostSummary[],
  today: Date = new Date(),
): MetadataRoute.Sitemap => [
  ...PAGES.flatMap((path) => entriesFor(siteUrl, path)),
  ...caseSlugs.flatMap((slug) => entriesFor(siteUrl, `/projetos/${slug}`)),
  ...posts.flatMap((post) =>
    entriesFor(siteUrl, `/journal/${post.slug}`, notAfterToday(post.date, today)),
  ),
]
