import { isAuthor } from '../content/journalAuthors'
import { isSubject } from '../content/journalSubjects'
import { outsideOgCharset } from '../seo/ogCharset'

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
  author: string
  title: string
  summary: string
  cover?: Cover
  video?: Video
  links: CitedLink[]
  draft: boolean
}

type Data = Record<string, unknown>

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const YOUTUBE_ID = /^[\w-]{11}$/

const CHAPTER_TIME = /^(?:\d{1,2}:)?\d{1,2}:\d{2}$/

const fail = (file: string, field: string, detail: string): never => {
  throw new Error(`Journal: ${file}: campo "${field}" ${detail}`)
}

const isRecord = (value: unknown): value is Data =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const text = (file: string, data: Data, field: string, prefix = ''): string => {
  const value = data[field]
  if (typeof value !== 'string' || value.trim() === '')
    return fail(file, `${prefix}${field}`, 'precisa ser um texto não vazio')
  return value
}

const ogText = (file: string, data: Data, field: string): string => {
  const value = text(file, data, field)
  const outside = outsideOgCharset(value)
  if (outside.length > 0)
    return fail(
      file,
      field,
      `tem caracteres fora do alfabeto latino das fontes da imagem de compartilhamento (${outside.join('')}); veja docs/seo-preview.md`,
    )
  return value
}

const positive = (file: string, data: Data, field: string, prefix: string): number => {
  const value = data[field]
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0)
    return fail(file, `${prefix}${field}`, 'precisa ser um inteiro positivo')
  return value
}

const isoDate = (file: string, value: unknown): string => {
  const raw = value instanceof Date ? value.toISOString().slice(0, 10) : value
  if (typeof raw !== 'string' || !ISO_DATE.test(raw) || Number.isNaN(Date.parse(raw)))
    return fail(file, 'date', 'precisa ser uma data ISO (AAAA-MM-DD)')
  return raw
}

const isHttps = (value: string): boolean => {
  try {
    return /^https:\/\//.test(value) && new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const url = (file: string, value: string, field: string): string => {
  if (!isHttps(value)) return fail(file, field, 'precisa ser uma URL https válida')
  return value
}

const cover = (file: string, value: unknown): Cover | undefined => {
  if (value === undefined) return undefined
  if (!isRecord(value)) return fail(file, 'cover', 'precisa ter src, width, height e alt')
  return {
    src: text(file, value, 'src', 'cover.'),
    width: positive(file, value, 'width', 'cover.'),
    height: positive(file, value, 'height', 'cover.'),
    alt: text(file, value, 'alt', 'cover.'),
  }
}

const list = <T>(
  file: string,
  value: unknown,
  field: string,
  item: (entry: Data, index: number) => T,
): T[] => {
  if (value === undefined) return []
  if (!Array.isArray(value)) return fail(file, field, 'precisa ser uma lista')
  return value.map((entry, index) =>
    isRecord(entry)
      ? item(entry, index)
      : fail(file, `${field}[${index}]`, 'precisa ser um objeto'),
  )
}

const citedLinks = (file: string, value: unknown, field: string): CitedLink[] =>
  list(file, value, field, (entry, index) => ({
    label: text(file, entry, 'label', `${field}[${index}].`),
    url: url(file, text(file, entry, 'url', `${field}[${index}].`), `${field}[${index}].url`),
  }))

const video = (file: string, value: unknown): Video => {
  if (!isRecord(value)) return fail(file, 'video.id', 'é obrigatório no tipo video')
  const id = value.id
  if (typeof id !== 'string' || !YOUTUBE_ID.test(id))
    return fail(file, 'video.id', 'precisa ser o id de 11 caracteres do YouTube')
  return {
    id,
    chapters: list(file, value.chapters, 'video.chapters', (entry, index) => {
      const time = text(file, entry, 'time', `video.chapters[${index}].`)
      if (!CHAPTER_TIME.test(time))
        fail(file, `video.chapters[${index}].time`, 'precisa ser mm:ss ou h:mm:ss')
      return { time, title: text(file, entry, 'title', `video.chapters[${index}].`) }
    }),
    links: citedLinks(file, value.links, 'video.links'),
  }
}

export const parseFrontmatter = (file: string, data: Data): Frontmatter => {
  const type = data.type
  if (!POST_TYPES.includes(type as PostType))
    return fail(file, 'type', `precisa ser ${POST_TYPES.join(' ou ')}`)
  if (!isSubject(data.subject))
    return fail(file, 'subject', 'não está em content/journal/subjects.json')
  if (!isAuthor(data.author))
    return fail(file, 'author', 'não está em content/journal/authors.json')
  if (data.draft !== undefined && typeof data.draft !== 'boolean')
    return fail(file, 'draft', 'precisa ser true ou false')
  if (type === 'article' && data.video !== undefined)
    return fail(file, 'video', 'só vale no tipo video')
  if (type === 'video' && data.links !== undefined)
    return fail(file, 'links', 'no tipo video fica em video.links')
  const parsedVideo = type === 'video' ? video(file, data.video) : undefined
  return {
    type: type as PostType,
    subject: data.subject,
    date: isoDate(file, data.date),
    author: data.author,
    title: ogText(file, data, 'title'),
    summary: ogText(file, data, 'summary'),
    cover: cover(file, data.cover),
    video: parsedVideo,
    links: parsedVideo ? parsedVideo.links : citedLinks(file, data.links, 'links'),
    draft: data.draft === true,
  }
}
