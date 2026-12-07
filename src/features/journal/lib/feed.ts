import type { Locale } from '@/lib/i18n/routing'
import { messages } from '@/messages'
import type { PostSummary } from './posts'

export const FEED_LIMIT = 20

const LANGUAGE: Record<Locale, string> = { pt: 'pt-BR', en: 'en' }

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const midnight = (iso: string) => new Date(`${iso}T00:00:00Z`)

const pubDate = (iso: string) => midnight(iso).toUTCString()

const atomDate = (iso: string) => midnight(iso).toISOString().replace('.000Z', 'Z')

const latest = (posts: readonly PostSummary[]) =>
  posts
    .map((post) => post.updatedAt ?? post.date)
    .sort()
    .at(-1) ?? ''

export const buildFeed = (locale: Locale, posts: readonly PostSummary[], site: string): string => {
  const base = site.replace(/\/+$/, '')
  const journal = `${base}/${locale}/journal`
  const { Title, Description } = messages[locale].Journal.Feed
  const recent = posts.slice(0, FEED_LIMIT)
  const items = recent.map((post) => {
    const url = `${journal}/${post.slug}`
    return [
      '<item>',
      `<title>${escapeXml(post.title)}</title>`,
      `<link>${url}</link>`,
      `<guid isPermaLink="true">${url}</guid>`,
      `<pubDate>${pubDate(post.date)}</pubDate>`,
      ...(post.updatedAt ? [`<atom:updated>${atomDate(post.updatedAt)}</atom:updated>`] : []),
      `<description>${escapeXml(post.summary)}</description>`,
      '</item>',
    ].join('')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `<title>${escapeXml(Title)}</title>`,
    `<link>${journal}</link>`,
    `<description>${escapeXml(Description)}</description>`,
    `<language>${LANGUAGE[locale]}</language>`,
    `<atom:link href="${journal}/feed.xml" rel="self" type="application/rss+xml"/>`,
    ...(recent.length > 0 ? [`<lastBuildDate>${pubDate(latest(recent))}</lastBuildDate>`] : []),
    ...items,
    '</channel>',
    '</rss>',
  ].join('\n')
}
