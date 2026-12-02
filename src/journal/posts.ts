import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { evaluate } from '@mdx-js/mdx'
import matter from 'gray-matter'
import type { MDXContent } from 'mdx/types'
import * as runtime from 'react/jsx-runtime'
import { type Locale, routing } from '../i18n/routing'
import { type Heading, remarkOutline } from './outline'
import { type Frontmatter, parseFrontmatter } from './schema'

export type PostSummary = Omit<Frontmatter, 'draft'> & {
  slug: string
  locale: Locale
  readingMinutes: number
}

export type Post = PostSummary & { Body: MDXContent; headings: Heading[] }

export type Neighbors = { newer?: PostSummary; older?: PostSummary }

const WORDS_PER_MINUTE = 200

const refuse = (): never => {
  throw new Error('Journal: o cabeçalho só aceita YAML (---); ---js não é permitido')
}

const MATTER_OPTIONS = { engines: { js: refuse, javascript: refuse } }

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

export const createJournal = (dir: string) => {
  const read = (): Entry[] => {
    const names = readdirSync(dir).filter((name) => name.endsWith('.mdx'))
    const entries = names.map((name): Entry => {
      const match = FILE.exec(name)
      if (!match) throw new Error(`Journal: ${name}: o nome precisa ser <slug>.<pt|en>.mdx`)
      const [, slug, locale] = match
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
    const drafts = new Set(
      entries.filter((entry) => entry.meta.draft).map((entry) => entry.meta.slug),
    )
    return entries.filter((entry) => !drafts.has(entry.meta.slug))
  }

  const summary = ({ meta, minutes }: Entry): PostSummary => {
    const { draft: _draft, ...rest } = meta
    return { ...rest, readingMinutes: minutes }
  }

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
      remarkPlugins: [remarkOutline(headings)],
    })
    return { ...summary(entry), Body, headings }
  }

  const getNeighbors = (locale: Locale, slug: string): Neighbors => {
    const posts = getPosts(locale)
    const index = posts.findIndex((post) => post.slug === slug)
    if (index === -1) return {}
    return { newer: posts[index - 1], older: posts[index + 1] }
  }

  return { getPosts, getPostSlugs, getPost, getNeighbors }
}

const journal = createJournal(join(process.cwd(), 'content', 'journal'))

export const { getPosts, getPostSlugs, getPost, getNeighbors } = journal
