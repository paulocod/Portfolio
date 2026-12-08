import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { evaluate } from '@mdx-js/mdx'
import matter from 'gray-matter'
import type { MDXContent } from 'mdx/types'
import * as runtime from 'react/jsx-runtime'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeExternalLinks from 'rehype-external-links'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { createHighlighter } from 'shiki'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { getAuthor } from '@/lib/content/journalAuthors'
import type { Frontmatter, PostSummary } from '@/lib/content/journalPost'
import { JOURNAL_PAGE_SEGMENT } from '@/lib/i18n/knownRoutes'
import { type Locale, routing } from '@/lib/i18n/routing'
import { messages } from '@/messages'
import { type Heading, rehypeOutline, remarkFigureNumbers } from './outline'
import { buildPostMarkdown } from './postMarkdown'
import { parseFrontmatter } from './schema'

export type { PostSummary }

export type Post = PostSummary & { Body: MDXContent; headings: Heading[] }

export type Neighbors = { newer?: PostSummary; older?: PostSummary }

const WORDS_PER_MINUTE = 200

const refuse = (): never => {
  throw new Error('Journal: o cabeçalho só aceita YAML (---); ---js não é permitido')
}

const MATTER_OPTIONS = { engines: { js: refuse, javascript: refuse } }

const PRETTY_CODE = {
  theme: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
  keepBackground: false,
  getHighlighter: (options: Parameters<typeof createHighlighter>[0]) =>
    createHighlighter({ ...options, engine: createJavaScriptRegexEngine() }),
}

const HEADING_LINK = {
  behavior: 'wrap' as const,
  properties: { className: ['inline-block min-h-[44px] leading-[44px]'] },
}

const newTabNotice = (locale: Locale) => ({
  type: 'element' as const,
  tagName: 'span',
  properties: { className: ['visually-hidden'] },
  children: [{ type: 'text' as const, value: ` ${messages[locale].Layout.NewTab}` }],
})

const FILE = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.([a-z]{2})\.mdx$/

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const readingMinutes = (body: string): number => {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

type Entry = { meta: Frontmatter & { slug: string; locale: Locale }; body: string; minutes: number }

const byNewest = (a: PostSummary, b: PostSummary) =>
  b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)

type JournalOptions = { cache?: boolean }

export const createJournal = (dir: string, { cache = false }: JournalOptions = {}) => {
  let cached: Entry[] | undefined

  const readFiles = (): Entry[] => {
    const names = readdirSync(dir).filter((name) => name.endsWith('.mdx'))
    const entries = names.map((name): Entry => {
      const match = FILE.exec(name)
      if (!match) throw new Error(`Journal: ${name}: o nome precisa ser <slug>.<pt|en>.mdx`)
      const [, slug, locale] = match
      if (slug === JOURNAL_PAGE_SEGMENT)
        throw new Error(
          `Journal: ${name}: o nome "${JOURNAL_PAGE_SEGMENT}" é reservado para a paginação`,
        )
      if (!routing.locales.includes(locale as Locale))
        throw new Error(`Journal: ${name}: idioma "${locale}" não existe`)
      const { data, content } = matter(readFileSync(join(dir, name), 'utf8'), MATTER_OPTIONS)
      return {
        meta: { ...parseFrontmatter(name, data), slug, locale: locale as Locale },
        body: content,
        minutes: readingMinutes(content),
      }
    })
    const slugs = new Set(entries.map((entry) => entry.meta.slug))
    for (const slug of slugs)
      for (const locale of routing.locales)
        if (!entries.some((entry) => entry.meta.slug === slug && entry.meta.locale === locale))
          throw new Error(`Journal: o post "${slug}" precisa de ${slug}.${locale}.mdx`)
    return entries
  }

  const read = (): Entry[] => {
    if (!cache) return readFiles()
    cached ??= readFiles()
    return cached
  }

  const summary = ({ meta, minutes }: Entry): PostSummary => ({ ...meta, readingMinutes: minutes })

  const getPosts = (locale: Locale): PostSummary[] =>
    read()
      .filter((entry) => entry.meta.locale === locale)
      .map(summary)
      .sort(byNewest)

  const getPostSlugs = (): string[] => getPosts(routing.defaultLocale).map((post) => post.slug)

  const getPost = async (locale: Locale, slug: string): Promise<Post | null> => {
    if (!SLUG.test(slug)) return null
    const entry = read().find((item) => item.meta.slug === slug && item.meta.locale === locale)
    if (!entry) return null
    const headings: Heading[] = []
    const { default: Body } = await evaluate(entry.body, {
      ...runtime,
      development: false,
      remarkPlugins: [remarkGfm, remarkFigureNumbers()],
      rehypePlugins: [
        rehypeSlug,
        rehypeOutline(headings),
        [rehypeAutolinkHeadings, HEADING_LINK],
        [
          rehypeExternalLinks,
          { target: '_blank', rel: ['noopener', 'noreferrer'], content: newTabNotice(locale) },
        ],
        [rehypePrettyCode, PRETTY_CODE],
      ],
    })
    return { ...summary(entry), Body, headings }
  }

  const getPostMarkdown = (locale: Locale, slug: string, siteUrl: string): string | null => {
    if (!SLUG.test(slug)) return null
    const entry = read().find((item) => item.meta.slug === slug && item.meta.locale === locale)
    if (!entry) return null
    const { meta } = entry
    return buildPostMarkdown({
      title: meta.title,
      summary: meta.summary,
      date: meta.date,
      authorName: getAuthor(meta.author).name,
      body: entry.body,
      links: meta.links,
      linksLabel: messages[locale].Journal.Post.Links,
      siteUrl,
      videoId: meta.video?.id,
    })
  }

  const getNeighbors = (locale: Locale, slug: string): Neighbors => {
    const posts = getPosts(locale)
    const index = posts.findIndex((post) => post.slug === slug)
    if (index === -1) return {}
    return { newer: posts[index - 1], older: posts[index + 1] }
  }

  return { getPosts, getPostSlugs, getPost, getPostMarkdown, getNeighbors }
}

const journal = createJournal(join(process.cwd(), 'content', 'journal'), {
  cache: process.env.NODE_ENV !== 'development',
})

export const { getPosts, getPostSlugs, getPost, getPostMarkdown, getNeighbors } = journal
