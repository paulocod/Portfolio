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

const pubDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toUTCString()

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
    ...(recent[0] ? [`<lastBuildDate>${pubDate(recent[0].date)}</lastBuildDate>`] : []),
    ...items,
    '</channel>',
    '</rss>',
  ].join('\n')
}
