import type { Locale } from '@/lib/i18n/locale'

export const POST_TYPES = ['article', 'video'] as const

export type PostType = (typeof POST_TYPES)[number]

export type Cover = { src: string; width: number; height: number; alt: string }

export type Chapter = { time: string; title: string }

export type CitedLink = { label: string; url: string }

export type VideoLink = CitedLink

export type Video = { id: string; chapters: Chapter[]; links: VideoLink[] }

export type Frontmatter = {
  type: PostType
  subject: string
  date: string
  updatedAt?: string
  author: string
  title: string
  summary: string
  tags: string[]
  canonical?: string
  cover?: Cover
  video?: Video
  links: CitedLink[]
}

export type PostSummary = Frontmatter & {
  slug: string
  locale: Locale
  readingMinutes: number
}
