export const BODY_SEARCH_MIN = 2

export const BODY_SEARCH_LIMIT = 5

export type ExcerptPart = { text: string; mark: boolean }

export type BodyHit = { url: string; title: string; excerpt: ExcerptPart[] }

type PagefindRecord = { url: string; excerpt: string; meta: { title?: string } }

export type BodySearchEngine = {
  search: (term: string) => Promise<{ results: { data: () => Promise<PagefindRecord> }[] }>
}

export type BodySearchLoader = () => Promise<BodySearchEngine>

const ENTITIES: Record<string, string> = {
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
  '&#39;': "'",
  '&amp;': '&',
}

const decode = (text: string) => text.replace(/&(?:lt|gt|quot|amp|#x27|#39);/g, (e) => ENTITIES[e])

const toRoute = (url: string) => url.replace(/(?:\/index)?\.html$/, '')

export const parseExcerpt = (html: string): ExcerptPart[] => {
  const parts: ExcerptPart[] = []
  const push = (text: string, mark: boolean) => {
    if (text === '') return
    const previous = parts[parts.length - 1]
    if (previous && previous.mark === mark) previous.text += text
    else parts.push({ text, mark })
  }
  html.split(/(<mark>.*?<\/mark>)/s).forEach((chunk) => {
    const marked = /^<mark>(.*)<\/mark>$/s.exec(chunk)
    if (marked) push(decode(marked[1]), true)
    else push(decode(chunk), false)
  })
  return parts
}

export const searchBody = async (
  term: string,
  load: BodySearchLoader,
): Promise<BodyHit[] | null> => {
  const needle = term.trim()
  if (needle.length < BODY_SEARCH_MIN) return []
  try {
    const engine = await load()
    const { results } = await engine.search(needle)
    const records = await Promise.all(
      results.slice(0, BODY_SEARCH_LIMIT).map((result) => result.data()),
    )
    return records.map((record) => ({
      url: toRoute(record.url),
      title: record.meta.title ?? toRoute(record.url),
      excerpt: parseExcerpt(record.excerpt),
    }))
  } catch {
    return null
  }
}
