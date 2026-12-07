import { expect, test } from 'playwright/test'
import { securityHeaders, staticAssetCache } from '../headers.config'
import { homeItem, localizedHref, navItems } from '../src/components/layout/nav'
import { routing } from '../src/lib/i18n/routing'
import notFoundEn from '../src/messages/en/NotFound.json' with { type: 'json' }
import notFoundPt from '../src/messages/pt/NotFound.json' with { type: 'json' }

const notFound = { en: notFoundEn, pt: notFoundPt }

const REQUEST = { maxRedirects: 0, timeout: 15_000 }

const NAV_PAGES = routing.locales.flatMap((locale) =>
  [homeItem, ...navItems].map((item) => localizedHref(locale, item.href)),
)

const TYPED_FILES = [
  { path: '/robots.txt', type: 'text/plain' },
  { path: '/llms.txt', type: 'text/plain' },
  { path: '/sitemap.xml', type: 'application/xml' },
  { path: '/manifest.webmanifest', type: 'application/manifest+json' },
  { path: '/pt/journal/feed.xml', type: 'application/rss+xml' },
  { path: '/imgs/profile-pic-lg.jpeg', type: 'image/jpeg' },
  { path: '/icon-192.png', type: 'image/png' },
]

const HEADER_PATHS = [
  '/',
  '/pt/nao-existe',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/imgs/profile-pic-lg.jpeg',
  '/icon-192.png',
]

const MISSING = ['/pt/nao-existe', '/manifest.json', '/icons/aws.svg']

const NOT_FOUND_PAGES = [
  { locale: 'en', path: '/nao-existe' },
  { locale: 'en', path: '/en/nao-existe' },
  { locale: 'en', path: '/fr' },
  { locale: 'en', path: '/en/projetos/nao-existe' },
  { locale: 'pt', path: '/pt/nao-existe' },
  { locale: 'pt', path: '/pt/projetos/nao-existe' },
  { locale: 'pt', path: '/pt/journal/nao-existe' },
] as const

const DYNAMIC_INDEXES = ['/journal', '/projetos']
const IMAGE_CACHE_PATH = '/imgs/profile-pic-lg.jpeg'

const contentType = (headers: Record<string, string>) =>
  (headers['content-type'] ?? '').split(';')[0]?.trim()

const sitemapPaths = (xml: string) =>
  [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => new URL(match[1] ?? '').pathname)

test('GET / redireciona para /en', async ({ request }) => {
  const response = await request.get('/', REQUEST)
  expect([307, 308]).toContain(response.status())
  expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe('/en')
})

for (const file of TYPED_FILES) {
  test(`GET ${file.path} responde 200 com ${file.type}`, async ({ request }) => {
    const response = await request.get(file.path, REQUEST)
    expect(response.status()).toBe(200)
    expect(contentType(response.headers())).toBe(file.type)
  })
}

test('o sitemap lista as páginas da navegação e todas respondem 200', async ({ request }) => {
  const sitemap = sitemapPaths(await (await request.get('/sitemap.xml', REQUEST)).text())
  for (const page of NAV_PAGES) expect.soft(sitemap, page).toContain(page)
  for (const path of sitemap) {
    expect.soft((await request.get(path, REQUEST)).status(), path).toBe(200)
  }
})

for (const path of MISSING) {
  test(`GET ${path} responde 404`, async ({ request }) => {
    expect((await request.get(path, REQUEST)).status()).toBe(404)
  })
}

for (const { locale, path } of NOT_FOUND_PAGES) {
  test(`GET ${path} mostra a 404 do site em ${locale}`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    expect(response?.headers()['x-robots-tag'] ?? '').toContain('noindex')
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(notFound[locale].Heading)
  })
}

for (const path of HEADER_PATHS) {
  test(`cabeçalhos de segurança em ${path}`, async ({ request }) => {
    const headers = (await request.get(path, REQUEST)).headers()
    for (const { key, value } of securityHeaders) {
      expect(headers[key.toLowerCase()], key).toBe(value)
    }
    expect(headers['strict-transport-security']?.split(',').length ?? 1).toBe(1)
    expect(headers['x-xss-protection']).toBeUndefined()
    expect(headers['content-security-policy'] ?? '').not.toMatch(/(?<!wasm-)unsafe-eval/)
  })
}

test(`GET ${IMAGE_CACHE_PATH} tem o Cache-Control de /imgs`, async ({ request }) => {
  const response = await request.get(IMAGE_CACHE_PATH, REQUEST)
  expect(response.headers()['cache-control']).toBe(staticAssetCache)
})

test('as páginas do sitemap vêm pré-renderizadas do build', async ({ request, baseURL }) => {
  test.skip(new URL(baseURL ?? '').hostname !== 'localhost', 'só no build local')
  const sitemap = sitemapPaths(await (await request.get('/sitemap.xml', REQUEST)).text())
  const rendered = sitemap.filter((path) => !DYNAMIC_INDEXES.some((index) => path.endsWith(index)))
  expect(rendered.length).toBeGreaterThan(0)
  for (const path of rendered) {
    const response = await request.get(path, REQUEST)
    expect.soft(response.headers()['x-nextjs-cache'], path).toBe('HIT')
  }
})
