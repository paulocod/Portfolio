import type { CitedLink } from '@/lib/content/journalPost'

const FENCE = /(```[\s\S]*?```)/

const FIGURE = /^[ \t]*<Figure\b([\s\S]*?)\/>/gm

const COMPONENT = /^[ \t]*<([A-Z][A-Za-z0-9]*)/m

const ATTRIBUTE = /([A-Za-z]+)=(?:"([^"]*)"|\{([^}]*)\})/g

const REQUIRED = ['src', 'alt', 'caption', 'width', 'height'] as const

const absolute = (src: string, siteUrl: string) =>
  src.startsWith('/') ? `${siteUrl.replace(/\/+$/, '')}${src}` : src

const escapeBackslash = (text: string) => text.replace(/\\/g, '\\\\')

const escapeAlt = (text: string) => escapeBackslash(text).replace(/[[\]]/g, '\\$&')

const escapeCaption = (text: string) => escapeBackslash(text).replace(/\*/g, '\\*')

const figureToMarkdown = (attributes: string, siteUrl: string) => {
  const values = new Map<string, string>()
  for (const [, name, quoted, braced] of attributes.matchAll(ATTRIBUTE))
    values.set(name, quoted ?? braced)
  for (const name of REQUIRED)
    if (!values.has(name)) throw new Error(`Journal: Figure sem o atributo "${name}"`)
  const src = absolute(values.get('src') as string, siteUrl)
  return `![${escapeAlt(values.get('alt') as string)}](${src})\n*${escapeCaption(values.get('caption') as string)}*`
}

const proseToMarkdown = (text: string, siteUrl: string) => {
  const converted = text.replace(FIGURE, (_, attributes: string) =>
    figureToMarkdown(attributes, siteUrl),
  )
  const component = COMPONENT.exec(converted)
  if (component)
    throw new Error(`Journal: o componente <${component[1]}> não tem versão em markdown`)
  return converted
}

export const bodyToMarkdown = (body: string, siteUrl: string): string =>
  body
    .split(FENCE)
    .map((part, index) => (index % 2 === 1 ? part : proseToMarkdown(part, siteUrl)))
    .join('')

type PostMarkdown = {
  title: string
  summary: string
  date: string
  authorName: string
  body: string
  links: CitedLink[]
  linksLabel: string
  siteUrl: string
  videoId?: string
}

export const buildPostMarkdown = ({
  title,
  summary,
  date,
  authorName,
  body,
  links,
  linksLabel,
  siteUrl,
  videoId,
}: PostMarkdown): string => {
  const sections = [
    `# ${title}`,
    `> ${summary}`,
    `${authorName} · ${date}`,
    ...(videoId ? [`<https://www.youtube.com/watch?v=${videoId}>`] : []),
    bodyToMarkdown(body, siteUrl).trim(),
    ...(links.length > 0
      ? [
          [`## ${linksLabel}`, '', ...links.map((link) => `- [${link.label}](${link.url})`)].join(
            '\n',
          ),
        ]
      : []),
  ]
  return `${sections.join('\n\n')}\n`
}
