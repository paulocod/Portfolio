const LOCALES = ['en', 'pt']
const NAV_HREFS = ['', '/sobre', '/projetos', '/experiencia', '/journal', '/contato']

export const NAV_PAGES = LOCALES.flatMap((locale) => NAV_HREFS.map((href) => `/${locale}${href}`))

const REDIRECTS = [
  { path: '/', status: [307, 308], to: '/en', name: 'GET / redireciona para /en' },
  {
    path: '/pt/lab',
    status: [308],
    to: '/pt/journal',
    name: 'GET /pt/lab redireciona com 308 para /pt/journal',
  },
  {
    path: '/pt/escrita',
    status: [308],
    to: '/pt/journal',
    name: 'GET /pt/escrita redireciona com 308 para /pt/journal',
  },
]

const TYPED_FILES = [
  { path: '/robots.txt', type: 'text/plain' },
  { path: '/sitemap.xml', type: 'application/xml' },
  { path: '/manifest.webmanifest', type: 'application/manifest+json' },
  { path: '/pt/journal/feed.xml', type: 'application/rss+xml' },
]

const MISSING = ['/pt/nao-existe', '/manifest.json', '/icons/aws.svg']

export const parseSitemap = (xml) =>
  [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1])

export const sitemapPaths = (xml) => parseSitemap(xml).map((url) => new URL(url).pathname)

const urlFor = (base, path) => new URL(path, base.endsWith('/') ? base : `${base}/`).href

const pathOf = (location, base) => (location ? new URL(location, base).pathname : '')

const typeOf = (response) => (response.headers.get('content-type') ?? '').split(';')[0].trim()

const describeError = (error) => {
  if (!(error instanceof Error)) return String(error)
  const cause = error.cause instanceof Error ? error.cause : null
  const code = cause && 'code' in cause ? cause.code : cause?.message
  return code ? `${error.message} (${code})` : error.message
}

const pass = (name, detail = '') => ({ name, ok: true, detail })
const fail = (name, detail) => ({ name, ok: false, detail })

export const runSmoke = async ({ base, fetch, timeoutMs = 15000 }) => {
  const request = async (path) => {
    const signal = AbortSignal.timeout(timeoutMs)
    try {
      return { response: await fetch(urlFor(base, path), { redirect: 'manual', signal }) }
    } catch (error) {
      if (signal.aborted) return { error: `tempo esgotado em ${path}` }
      return { error: describeError(error) }
    }
  }

  const results = []

  for (const redirect of REDIRECTS) {
    const { response, error } = await request(redirect.path)
    if (error) {
      results.push(fail(redirect.name, error))
      continue
    }
    const location = pathOf(response.headers.get('location'), base)
    const detail = `recebeu ${response.status} ${location || 'sem location'}`
    const ok = redirect.status.includes(response.status) && location === redirect.to
    results.push(ok ? pass(redirect.name, detail) : fail(redirect.name, detail))
  }

  let sitemap = null
  for (const file of TYPED_FILES) {
    const name = `GET ${file.path} responde 200 com ${file.type}`
    const { response, error } = await request(file.path)
    if (error) {
      results.push(fail(name, error))
      continue
    }
    const type = typeOf(response)
    const detail = `recebeu ${response.status} ${type || 'sem content-type'}`
    const ok = response.status === 200 && type === file.type
    if (ok && file.path === '/sitemap.xml') sitemap = sitemapPaths(await response.text())
    results.push(ok ? pass(name, detail) : fail(name, detail))
  }

  for (const page of NAV_PAGES) {
    const name = `sitemap lista ${page}`
    if (!sitemap) results.push(fail(name, 'sitemap indisponível'))
    else if (sitemap.includes(page)) results.push(pass(name))
    else results.push(fail(name, 'página da navegação fora do sitemap'))
  }

  for (const path of sitemap ?? []) {
    const name = `GET ${path} responde 200 (sitemap)`
    const { response, error } = await request(path)
    if (error) results.push(fail(name, error))
    else if (response.status === 200) results.push(pass(name, 'recebeu 200'))
    else results.push(fail(name, `recebeu ${response.status}`))
  }

  for (const path of MISSING) {
    const name = `GET ${path} responde 404`
    const { response, error } = await request(path)
    if (error) results.push(fail(name, error))
    else if (response.status === 404) results.push(pass(name, 'recebeu 404'))
    else results.push(fail(name, `recebeu ${response.status}`))
  }

  return results
}

export const formatReport = (results) => {
  const lines = results.map((result) =>
    result.ok
      ? `ok    ${result.name}`
      : `FALHA ${result.name}${result.detail ? `: ${result.detail}` : ''}`,
  )
  const failed = results.filter((result) => !result.ok).length
  const summary =
    failed > 0
      ? `${failed} de ${results.length} checagens falharam`
      : `${results.length} checagens passaram`
  return `${lines.join('\n')}\n\n${summary}\n`
}
