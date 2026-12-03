import { securityHeaders, staticAssetCache } from '../headers.config.mjs'

const LOCALES = ['en', 'pt']
const NAV_HREFS = ['', '/sobre', '/projetos', '/experiencia', '/journal', '/contato']

export const NAV_PAGES = LOCALES.flatMap((locale) => NAV_HREFS.map((href) => `/${locale}${href}`))

const REDIRECTS = [
  { path: '/', status: [307, 308], to: '/en', name: 'GET / redireciona para /en' },
  { path: '/lab', status: [308], to: '/en/journal', name: 'GET /lab redireciona para /en/journal' },
  {
    path: '/escrita',
    status: [308],
    to: '/en/journal',
    name: 'GET /escrita redireciona para /en/journal',
  },
]

const TYPED_FILES = [
  { path: '/robots.txt', type: 'text/plain' },
  { path: '/llms.txt', type: 'text/plain' },
  { path: '/sitemap.xml', type: 'application/xml' },
  { path: '/manifest.webmanifest', type: 'application/manifest+json' },
  { path: '/pt/journal/feed.xml', type: 'application/rss+xml' },
  { path: '/imgs/profile-pic-lg.jpeg', type: 'image/jpeg' },
  { path: '/icon-192.png', type: 'image/png' },
]

export const HEADER_PATHS = [
  '/',
  '/pt/nao-existe',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/imgs/profile-pic-lg.jpeg',
  '/icon-192.png',
]

const DYNAMIC_INDEXES = ['/journal', '/projetos']

export const missingPrerendered = (sitemap, prerendered) => {
  const built = new Set(prerendered)
  return sitemap
    .map((path) => path.replace(/\/$/, ''))
    .filter((path) => !DYNAMIC_INDEXES.some((index) => path.endsWith(index)))
    .filter((path) => !built.has(path))
}

const IMAGE_CACHE_PATH = '/imgs/profile-pic-lg.jpeg'

const headerProblems = (response) => {
  const problems = []
  for (const { key, value } of securityHeaders) {
    const served = response.headers.get(key)
    if (served === null) problems.push(`falta ${key}`)
    else if (served !== value) problems.push(`${key} diferente: ${served}`)
  }
  const hsts = response.headers.get('strict-transport-security')
  if (hsts !== null && hsts.split(',').length > 1) {
    problems.push('mais de um strict-transport-security')
  }
  if (response.headers.has('x-xss-protection')) problems.push('x-xss-protection presente')
  if ((response.headers.get('content-security-policy') ?? '').includes('unsafe-eval')) {
    problems.push('CSP com unsafe-eval')
  }
  return problems
}

const MISSING = ['/pt/nao-existe', '/manifest.json', '/icons/aws.svg']

const NOT_FOUND_PAGES = [
  { locale: 'en', path: '/nao-existe' },
  { locale: 'en', path: '/en/nao-existe' },
  { locale: 'en', path: '/fr' },
  { locale: 'en', path: '/en/projetos/nao-existe' },
  { locale: 'pt', path: '/pt/nao-existe' },
  { locale: 'pt', path: '/pt/projetos/nao-existe' },
  { locale: 'pt', path: '/pt/journal/nao-existe' },
]

const isSiteNotFound = (html, locale) =>
  !html.includes('next-error-h1') &&
  html.includes('notfound') &&
  new RegExp(`<html[^>]*\\slang="${locale}"`).test(html)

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

export const runSmoke = async ({ base, fetch, timeoutMs = 15000, prerendered = new Array(0) }) => {
  const seen = new Map()
  const request = async (path) => {
    const signal = AbortSignal.timeout(timeoutMs)
    try {
      const response = await fetch(urlFor(base, path), { redirect: 'manual', signal })
      seen.set(path, response)
      return { response }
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

  for (const { locale, path } of NOT_FOUND_PAGES) {
    const name = `GET ${path} mostra a 404 do site em ${locale}`
    const { response, error } = await request(path)
    if (error) results.push(fail(name, error))
    else if (response.status !== 404) results.push(fail(name, `recebeu ${response.status}`))
    else if (!isSiteNotFound(await response.clone().text(), locale)) {
      results.push(fail(name, 'a resposta não é a página 404 do site'))
    } else if (!(response.headers.get('x-robots-tag') ?? '').includes('noindex')) {
      results.push(fail(name, 'a 404 não tem x-robots-tag noindex'))
    } else results.push(pass(name))
  }

  for (const path of [...HEADER_PATHS, ...(sitemap ?? []).slice(0, 1)]) {
    const response = seen.get(path)
    if (!response) continue
    const name = `cabeçalhos de segurança em ${path}`
    const problems = headerProblems(response)
    results.push(problems.length === 0 ? pass(name) : fail(name, problems.join('; ')))
  }

  if (prerendered.length > 0 && sitemap) {
    const name = 'páginas do sitemap pré-renderizadas no build'
    const missing = missingPrerendered(sitemap, prerendered)
    results.push(missing.length === 0 ? pass(name) : fail(name, `dinâmicas: ${missing.join(', ')}`))
  }

  const image = seen.get(IMAGE_CACHE_PATH)
  if (image) {
    const name = `GET ${IMAGE_CACHE_PATH} tem o Cache-Control de /imgs`
    const cache = image.headers.get('cache-control')
    if (cache === staticAssetCache) results.push(pass(name))
    else results.push(fail(name, `recebeu ${cache ?? 'sem cache-control'}`))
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
