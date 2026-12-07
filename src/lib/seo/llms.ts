import type { PostSummary } from '@/lib/content/journalPost'
import { MARKDOWN_SUFFIX } from '@/lib/i18n/knownRoutes'
import { type Locale, routing } from '@/lib/i18n/routing'
import { messages } from '@/messages'

const PAGES = [
  ['', 'home'],
  ['/sobre', 'about'],
  ['/experiencia', 'experience'],
  ['/projetos', 'projects'],
  ['/journal', 'journal'],
  ['/contato', 'contact'],
  ['/ai-policy', 'aiPolicy'],
] as const

export const LLMS_POSTS_LIMIT = 20

const LANGUAGE_NAMES = { pt: 'Português', en: 'English' } as const

export const buildLlmsTxt = (
  siteUrl: string,
  posts: Partial<Record<Locale, readonly PostSummary[]>> = {},
): string => {
  const base = siteUrl.replace(/\/+$/, '')
  const { SiteName, Descriptions } = messages[routing.defaultLocale].Seo
  const sections = routing.locales.map((locale) => {
    const { Titles, Seo, Journal } = messages[locale]
    const links = PAGES.map(
      ([path, key]) => `- [${Titles[key]}](${base}/${locale}${path}): ${Seo.Descriptions[key]}`,
    )
    const recent = (posts[locale] ?? []).slice(0, LLMS_POSTS_LIMIT)
    const journal = recent.map(
      (post) =>
        `- [${post.title}](${base}/${locale}/journal/${post.slug}${MARKDOWN_SUFFIX}): ${post.summary}`,
    )
    return [
      `## ${LANGUAGE_NAMES[locale]}`,
      '',
      ...links,
      ...(journal.length > 0 ? ['', `### ${Journal.Title}`, '', ...journal] : []),
    ].join('\n')
  })
  return [
    `# ${SiteName}`,
    '',
    `> ${Descriptions.home}`,
    '',
    sections.join('\n\n'),
    '',
    `${base}/sitemap.xml`,
    '',
  ].join('\n')
}
