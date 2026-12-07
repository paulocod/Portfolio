import { contactLinks } from '@/lib/content/contactLinks'
import { getAuthor } from '@/lib/content/journalAuthors'
import type { PostSummary } from '@/lib/content/journalPost'
import { CONTENT_LICENSE } from '@/lib/content/license'
import { HREFLANG, localizedUrl } from '@/lib/i18n/alternates'
import type { Locale } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'
import { messages } from '@/messages'
import { modifiedDate } from './modifiedDate'
import { notAfterToday } from './notAfterToday'

type JsonLdData = Record<string, unknown>

const UNSAFE: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
}

export const serializeJsonLd = (data: JsonLdData): string =>
  JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (char) => UNSAFE[char])

const JsonLd = ({ data }: { data: JsonLdData }) => (
  <script
    type="application/ld+json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD serializado com < > & escapados
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
  />
)

export default JsonLd

const CONTEXT = 'https://schema.org'

const person = (locale: Locale, name = messages[locale].Seo.SiteName) => ({
  '@type': 'Person',
  name,
  url: localizedUrl(siteUrl, locale),
})

export const personJsonLd = (locale: Locale): JsonLdData => ({
  '@context': CONTEXT,
  ...person(locale),
  jobTitle: messages[locale].Seo.Og.Role,
  description: messages[locale].Seo.Descriptions.home,
  image: `${siteUrl.replace(/\/+$/, '')}/imgs/profile-pic-lg.jpeg`,
  knowsAbout: Object.values(messages[locale].Seo.KnowsAbout),
  sameAs: [
    contactLinks.github,
    contactLinks.linkedin,
    contactLinks.medium,
    contactLinks.devto,
    contactLinks.tabnews,
  ],
})

export const postJsonLd = (
  locale: Locale,
  post: PostSummary,
  today: Date = new Date(),
): JsonLdData => {
  const published = notAfterToday(post.date, today)
  const url = localizedUrl(siteUrl, locale, `/journal/${post.slug}`)
  const image = `${url}/opengraph-image`
  const shared = {
    '@context': CONTEXT,
    url,
    description: post.summary,
    datePublished: published,
    ...(post.updatedAt && { dateModified: modifiedDate(post, today) }),
    license: CONTENT_LICENSE.url,
    inLanguage: HREFLANG[locale],
    author: person(locale, getAuthor(post.author).name),
  }
  if (post.type === 'video' && post.video)
    return {
      ...shared,
      '@type': 'VideoObject',
      name: post.title,
      uploadDate: published,
      thumbnailUrl: [image],
      embedUrl: `https://www.youtube.com/embed/${post.video.id}`,
    }
  return {
    ...shared,
    '@type': 'BlogPosting',
    headline: post.title,
    image,
    mainEntityOfPage: url,
  }
}

export type BreadcrumbPage =
  | 'about'
  | 'projects'
  | 'experience'
  | 'journal'
  | 'contact'
  | 'aiPolicy'

const PAGE_PATHS: Record<BreadcrumbPage, string> = {
  about: '/sobre',
  projects: '/projetos',
  experience: '/experiencia',
  journal: '/journal',
  contact: '/contato',
  aiPolicy: '/ai-policy',
}

type BreadcrumbOptions = { page: BreadcrumbPage; post?: { slug: string; title: string } }

export const breadcrumbJsonLd = (locale: Locale, { page, post }: BreadcrumbOptions): JsonLdData => {
  const nav = messages[locale].Layout.Nav
  const trail = [
    { name: nav.home, path: '' },
    {
      name: page === 'aiPolicy' ? messages[locale].AiPolicy.Title : nav[page],
      path: PAGE_PATHS[page],
    },
    ...(post ? [{ name: post.title, path: `/journal/${post.slug}` }] : []),
  ]
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: localizedUrl(siteUrl, locale, path),
    })),
  }
}
