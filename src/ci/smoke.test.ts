import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildCsp, securityHeaders, staticAssetCache } from '../../headers.config.mjs'
import {
  formatReport,
  HEADER_PATHS,
  missingPrerendered,
  NAV_PAGES,
  parseSitemap,
  runSmoke,
  sitemapPaths,
} from '../../scripts/smoke-checks.mjs'
import { routing } from '../i18n/routing'
import { homeItem, localizedHref, navItems } from '../layout/nav'

const BASE = 'http://localhost:3000'

type Reply = {
  status: number
  headers?: Record<string, string>
  body?: string
  drop?: string[]
  extra?: [string, string][]
}

const secure = Object.fromEntries(
  (securityHeaders as { key: string; value: string }[]).map((header) => [
    header.key.toLowerCase(),
    header.value,
  ]),
)

const sitemapXml = (paths: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?><urlset>${paths
    .map((path) => `<url><loc>https://paulocampos.dev.br${path}</loc></url>`)
    .join('')}</urlset>`

const navPaths = routing.locales.flatMap((locale) =>
  [homeItem, ...navItems].map((item) => localizedHref(locale, item.href)),
)

const siteNotFound = (locale: string) =>
  `<!DOCTYPE html><html class="font" lang="${locale}"><body><section class="notfound"></section></body></html>`

const healthy = (): Map<string, Reply> => {
  const routes = new Map<string, Reply>()
  for (const path of navPaths) routes.set(path, { status: 200 })
  routes.set('/pt/projetos/caso', { status: 200 })
  routes.set('/', { status: 307, headers: { location: '/en' } })
  routes.set('/lab', { status: 308, headers: { location: '/en/journal' } })
  routes.set('/escrita', { status: 308, headers: { location: '/en/journal' } })
  routes.set('/robots.txt', { status: 200, headers: { 'content-type': 'text/plain' } })
  routes.set('/llms.txt', { status: 200, headers: { 'content-type': 'text/plain' } })
  routes.set('/sitemap.xml', {
    status: 200,
    headers: { 'content-type': 'application/xml' },
    body: sitemapXml([...navPaths, '/pt/projetos/caso']),
  })
  routes.set('/manifest.webmanifest', {
    status: 200,
    headers: { 'content-type': 'application/manifest+json' },
  })
  routes.set('/pt/journal/feed.xml', {
    status: 200,
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  })
  routes.set('/imgs/profile-pic-lg.jpeg', {
    status: 200,
    headers: { 'content-type': 'image/jpeg', 'cache-control': staticAssetCache },
  })
  routes.set('/icon-192.png', { status: 200, headers: { 'content-type': 'image/png' } })
  for (const [path, locale] of [
    ['/nao-existe', 'en'],
    ['/en/nao-existe', 'en'],
    ['/fr', 'en'],
    ['/en/projetos/nao-existe', 'en'],
    ['/pt/nao-existe', 'pt'],
    ['/pt/projetos/nao-existe', 'pt'],
    ['/pt/journal/nao-existe', 'pt'],
  ]) {
    routes.set(path, {
      status: 404,
      headers: { 'x-robots-tag': 'noindex' },
      body: siteNotFound(locale),
    })
  }
  return routes
}

const fakeFetch = (routes: Map<string, Reply>) => {
  const calls: { url: string; redirect?: string }[] = []
  const fetcher = async (url: string, init?: { redirect?: string }) => {
    calls.push({ url, redirect: init?.redirect })
    const { pathname } = new URL(url)
    const reply = routes.get(pathname) ?? { status: 404 }
    const headers = new Headers({ ...secure, ...reply.headers })
    for (const key of reply.drop ?? []) headers.delete(key)
    for (const [key, value] of reply.extra ?? []) headers.append(key, value)
    return new Response(reply.body ?? null, { status: reply.status, headers })
  }
  return { fetcher, calls }
}

const failures = async (routes: Map<string, Reply>) => {
  const { fetcher } = fakeFetch(routes)
  const results = await runSmoke({ base: BASE, fetch: fetcher })
  return results.filter((result) => !result.ok).map((result) => result.name)
}

describe('smoke: lista de rotas', () => {
  it('as páginas da navegação são as de src/layout/nav.ts nos dois idiomas', () => {
    expect([...NAV_PAGES].sort()).toEqual([...navPaths].sort())
  })

  it('lê as URLs do sitemap e as reduz ao caminho', () => {
    const xml = sitemapXml(['/pt', '/en/sobre'])
    expect(parseSitemap(xml)).toEqual([
      'https://paulocampos.dev.br/pt',
      'https://paulocampos.dev.br/en/sobre',
    ])
    expect(sitemapPaths(xml)).toEqual(['/pt', '/en/sobre'])
  })
})

describe('smoke: site saudável', () => {
  it('passa em tudo', async () => {
    expect(await failures(healthy())).toEqual([])
  })

  it('pede cada página do sitemap na base informada, sem seguir redirecionamento', async () => {
    const { fetcher, calls } = fakeFetch(healthy())
    await runSmoke({ base: 'http://127.0.0.1:4000/', fetch: fetcher })
    expect(calls.every((call) => call.url.startsWith('http://127.0.0.1:4000/'))).toBe(true)
    expect(calls.every((call) => call.redirect === 'manual')).toBe(true)
    expect(calls.map((call) => call.url)).toContain('http://127.0.0.1:4000/pt/projetos/caso')
  })

  it('aceita location absoluto no redirecionamento', async () => {
    const routes = healthy()
    routes.set('/', { status: 307, headers: { location: 'http://localhost:3000/en' } })
    expect(await failures(routes)).toEqual([])
  })
})

describe('smoke: o que falha', () => {
  it('raiz que não leva para /en', async () => {
    const routes = healthy()
    routes.set('/', { status: 307, headers: { location: '/pt' } })
    expect(await failures(routes)).toEqual(['GET / redireciona para /en'])
  })

  it.each(['/lab', '/escrita'])('%s que volta a dar 404 em vez de redirecionar', async (path) => {
    const routes = healthy()
    routes.set(path, { status: 404 })
    expect(await failures(routes)).toEqual([`GET ${path} redireciona para /en/journal`])
  })

  it('raiz que responde 200 em vez de redirecionar', async () => {
    const routes = healthy()
    routes.set('/', { status: 200 })
    expect(await failures(routes)).toEqual(['GET / redireciona para /en'])
  })

  it('página do sitemap fora do ar', async () => {
    const routes = healthy()
    routes.set('/pt/projetos/caso', { status: 500 })
    expect(await failures(routes)).toEqual(['GET /pt/projetos/caso responde 200 (sitemap)'])
  })

  it('página da navegação que sumiu do sitemap', async () => {
    const routes = healthy()
    routes.set('/sitemap.xml', {
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: sitemapXml(navPaths.filter((path) => path !== '/en/contato')),
    })
    expect(await failures(routes)).toEqual(['sitemap lista /en/contato'])
  })

  it('rota inexistente que não devolve 404', async () => {
    const routes = healthy()
    routes.set('/pt/nao-existe', { status: 200, body: siteNotFound('pt') })
    expect(await failures(routes)).toEqual([
      'GET /pt/nao-existe responde 404',
      'GET /pt/nao-existe mostra a 404 do site em pt',
    ])
  })

  it('404 com a página padrão do Next no lugar da página do site', async () => {
    const routes = healthy()
    routes.set('/pt/nao-existe', {
      status: 404,
      body: '<html lang="en"><body><h1 class="next-error-h1">404</h1></body></html>',
    })
    expect(await failures(routes)).toEqual(['GET /pt/nao-existe mostra a 404 do site em pt'])
  })

  it('rota inexistente com a página do site mas status 200', async () => {
    const routes = healthy()
    routes.set('/en/nao-existe', { status: 200, body: siteNotFound('en') })
    expect(await failures(routes)).toEqual(['GET /en/nao-existe mostra a 404 do site em en'])
  })

  it.each(['/nao-existe', '/pt/projetos/nao-existe', '/pt/journal/nao-existe'])(
    '%s com a 404 padrão do Next',
    async (path) => {
      const routes = healthy()
      routes.set(path, { status: 404, body: '<html><h1 class="next-error-h1">404</h1></html>' })
      const locale = path.startsWith('/pt') ? 'pt' : 'en'
      expect(await failures(routes)).toEqual([`GET ${path} mostra a 404 do site em ${locale}`])
    },
  )

  it.each(['/fr', '/en/projetos/nao-existe', '/pt/nao-existe'])(
    '%s sem noindex na 404',
    async (path) => {
      const routes = healthy()
      const locale = path.startsWith('/pt') ? 'pt' : 'en'
      routes.set(path, { status: 404, body: siteNotFound(locale) })
      expect(await failures(routes)).toEqual([`GET ${path} mostra a 404 do site em ${locale}`])
    },
  )

  it('404 do site no idioma errado', async () => {
    const routes = healthy()
    routes.set('/en/nao-existe', { status: 404, body: siteNotFound('pt') })
    expect(await failures(routes)).toEqual(['GET /en/nao-existe mostra a 404 do site em en'])
  })

  it('arquivo antigo que voltou a ser servido', async () => {
    const routes = healthy()
    routes.set('/manifest.json', { status: 200 })
    routes.set('/icons/aws.svg', { status: 200 })
    expect(await failures(routes)).toEqual([
      'GET /manifest.json responde 404',
      'GET /icons/aws.svg responde 404',
    ])
  })

  it('arquivo de SEO com tipo errado', async () => {
    const routes = healthy()
    routes.set('/robots.txt', { status: 200, headers: { 'content-type': 'text/html' } })
    routes.set('/pt/journal/feed.xml', { status: 404 })
    expect(await failures(routes)).toEqual([
      'GET /robots.txt responde 200 com text/plain',
      'GET /pt/journal/feed.xml responde 200 com application/rss+xml',
    ])
  })

  it('sitemap fora do ar falha sem derrubar as outras checagens', async () => {
    const routes = healthy()
    routes.set('/sitemap.xml', { status: 500 })
    const failed = await failures(routes)
    expect(failed).toContain('GET /sitemap.xml responde 200 com application/xml')
    expect(failed).toContain('sitemap lista /pt')
  })

  it('erro de rede vira falha legível', async () => {
    const results = await runSmoke({
      base: BASE,
      fetch: async () => {
        throw new Error('ECONNREFUSED')
      },
    })
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((result) => !result.ok)).toBe(true)
    expect(results[0].detail).toMatch(/ECONNREFUSED/)
  })
})

describe('smoke: cabeçalhos de segurança', () => {
  const firstPage = navPaths[0]

  it('confere o redirecionamento do proxy, a 404, os arquivos, as imagens e uma página do sitemap', async () => {
    expect(HEADER_PATHS).toEqual([
      '/',
      '/pt/nao-existe',
      '/robots.txt',
      '/sitemap.xml',
      '/manifest.webmanifest',
      '/imgs/profile-pic-lg.jpeg',
      '/icon-192.png',
    ])
    const { fetcher } = fakeFetch(healthy())
    const results = await runSmoke({ base: BASE, fetch: fetcher })
    const names = results.map((result) => result.name)
    for (const path of [...HEADER_PATHS, firstPage]) {
      expect(names).toContain(`cabeçalhos de segurança em ${path}`)
    }
    expect(names).toContain('GET /imgs/profile-pic-lg.jpeg tem o Cache-Control de /imgs')
  })

  it('os valores esperados são os do headers.config.mjs', () => {
    expect(Object.keys(secure)).toEqual([
      'x-content-type-options',
      'x-frame-options',
      'strict-transport-security',
      'permissions-policy',
      'referrer-policy',
      'cross-origin-opener-policy',
      'content-security-policy',
    ])
  })

  it('cabeçalho que falta no redirecionamento da raiz', async () => {
    const routes = healthy()
    routes.set('/', {
      status: 307,
      headers: { location: '/en' },
      drop: ['cross-origin-opener-policy'],
    })
    expect(await failures(routes)).toEqual(['cabeçalhos de segurança em /'])
  })

  it('valor diferente do headers.config.mjs', async () => {
    const routes = healthy()
    routes.set('/robots.txt', {
      status: 200,
      headers: { 'content-type': 'text/plain', 'referrer-policy': 'origin-when-cross-origin' },
    })
    expect(await failures(routes)).toEqual(['cabeçalhos de segurança em /robots.txt'])
  })

  it('X-XSS-Protection de volta', async () => {
    const routes = healthy()
    routes.set('/sitemap.xml', {
      ...(routes.get('/sitemap.xml') as Reply),
      extra: [['x-xss-protection', '1; mode=block']],
    })
    expect(await failures(routes)).toEqual(['cabeçalhos de segurança em /sitemap.xml'])
  })

  it('HSTS repetido', async () => {
    const routes = healthy()
    routes.set('/pt/nao-existe', {
      status: 404,
      headers: { 'x-robots-tag': 'noindex' },
      body: siteNotFound('pt'),
      extra: [['strict-transport-security', 'max-age=63072000']],
    })
    const { fetcher } = fakeFetch(routes)
    const results = await runSmoke({ base: BASE, fetch: fetcher })
    const failed = results.filter((result) => !result.ok)
    expect(failed.map((result) => result.name)).toEqual([
      'cabeçalhos de segurança em /pt/nao-existe',
    ])
    expect(failed[0]?.detail).toContain('mais de um strict-transport-security')
  })

  it('CSP servida com unsafe-eval', async () => {
    const routes = healthy()
    routes.set(firstPage, {
      status: 200,
      headers: { 'content-security-policy': buildCsp('development') },
    })
    const { fetcher } = fakeFetch(routes)
    const results = await runSmoke({ base: BASE, fetch: fetcher })
    const failed = results.filter((result) => !result.ok)
    expect(failed.map((result) => result.name)).toEqual([`cabeçalhos de segurança em ${firstPage}`])
    expect(failed[0]?.detail).toContain('CSP com unsafe-eval')
  })

  it('imagem de /imgs sem o cache de /imgs', async () => {
    const routes = healthy()
    routes.set('/imgs/profile-pic-lg.jpeg', {
      status: 200,
      headers: { 'content-type': 'image/jpeg' },
    })
    expect(await failures(routes)).toEqual([
      'GET /imgs/profile-pic-lg.jpeg tem o Cache-Control de /imgs',
    ])
  })

  it('imagem e ícone que somem falham pelo tipo', async () => {
    const routes = healthy()
    routes.delete('/icon-192.png')
    expect(await failures(routes)).toEqual(['GET /icon-192.png responde 200 com image/png'])
  })
})

describe('smoke: tempo limite', () => {
  it('cada pedido leva um sinal de tempo limite', async () => {
    const signals: unknown[] = []
    const { fetcher } = fakeFetch(healthy())
    await runSmoke({
      base: BASE,
      fetch: (url: string, init?: { redirect?: string; signal?: AbortSignal }) => {
        signals.push(init?.signal)
        return fetcher(url, init)
      },
    })
    expect(signals.length).toBeGreaterThan(0)
    expect(signals.every((signal) => signal instanceof AbortSignal)).toBe(true)
  })

  it('rota que não responde a tempo vira falha legível', async () => {
    const { fetcher } = fakeFetch(healthy())
    const results = await runSmoke({
      base: BASE,
      timeoutMs: 20,
      fetch: (url: string, init?: { redirect?: string; signal?: AbortSignal }) =>
        new URL(url).pathname === '/'
          ? new Promise<Response>((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
            })
          : fetcher(url, init),
    })
    const failed = results.filter((result) => !result.ok)
    expect(failed).toEqual([
      {
        name: 'GET / redireciona para /en',
        ok: false,
        detail: 'tempo esgotado em /',
      },
    ])
  })
})

describe('smoke: relatório', () => {
  it('lista falhas com o detalhe e fecha com a contagem', () => {
    const report = formatReport([
      { name: 'GET / redireciona para /en', ok: true, detail: '307 /en' },
      { name: 'GET /pt responde 200', ok: false, detail: 'recebeu 500' },
    ])
    expect(report).toContain('ok    GET / redireciona para /en')
    expect(report).toContain('FALHA GET /pt responde 200: recebeu 500')
    expect(report.trim().split('\n').at(-1)).toBe('1 de 2 checagens falharam')
  })

  it('fecha com sucesso quando nada falha', () => {
    const report = formatReport([{ name: 'a', ok: true, detail: '' }])
    expect(report.trim().split('\n').at(-1)).toBe('1 checagens passaram')
  })
})

describe('smoke: script npm', () => {
  it('roda o scripts/smoke.mjs com Node puro', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.smoke).toBe(
      'node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --disable-warning=ExperimentalWarning scripts/smoke.mjs',
    )
  })
})

describe('smoke: páginas pré-renderizadas', () => {
  const sitemap = ['/en', '/en/sobre', '/en/journal', '/en/journal/artigo', '/pt/projetos/caso']
  const built = ['/en', '/en/sobre', '/en/journal/artigo', '/pt/projetos/caso']

  it('não exige as listas de journal e projetos, que leem searchParams', () => {
    expect(missingPrerendered(sitemap, built)).toEqual([])
  })

  it('aponta a página do sitemap que deixou de ser pré-renderizada', () => {
    expect(missingPrerendered(sitemap, ['/en', '/en/journal/artigo', '/pt/projetos/caso'])).toEqual(
      ['/en/sobre'],
    )
  })

  it('aponta artigo e projeto que viraram dinâmicos', () => {
    expect(missingPrerendered(sitemap, ['/en', '/en/sobre'])).toEqual([
      '/en/journal/artigo',
      '/pt/projetos/caso',
    ])
  })

  it('o smoke falha com a rota dinâmica e passa com todas pré-renderizadas', async () => {
    const run = async (prerendered: string[]) => {
      const { fetcher } = fakeFetch(healthy())
      const results = await runSmoke({ base: BASE, fetch: fetcher, prerendered })
      return results.filter((result) => !result.ok).map((result) => result.name)
    }
    const all = [...navPaths, '/pt/projetos/caso']
    expect(await run(all)).toEqual([])
    expect(await run(all.filter((path) => path !== '/en/sobre'))).toEqual([
      'páginas do sitemap pré-renderizadas no build',
    ])
  })
})
