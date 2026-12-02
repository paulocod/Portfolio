import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  formatReport,
  NAV_PAGES,
  parseSitemap,
  runSmoke,
  sitemapPaths,
} from '../../scripts/smoke-checks.mjs'
import { routing } from '../i18n/routing'
import { homeItem, localizedHref, navItems } from '../layout/nav'

const BASE = 'http://localhost:3000'

type Reply = { status: number; headers?: Record<string, string>; body?: string }

const sitemapXml = (paths: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?><urlset>${paths
    .map((path) => `<url><loc>https://paulocampos.dev.br${path}</loc></url>`)
    .join('')}</urlset>`

const navPaths = routing.locales.flatMap((locale) =>
  [homeItem, ...navItems].map((item) => localizedHref(locale, item.href)),
)

const healthy = (): Map<string, Reply> => {
  const routes = new Map<string, Reply>()
  for (const path of navPaths) routes.set(path, { status: 200 })
  routes.set('/pt/projetos/caso', { status: 200 })
  routes.set('/', { status: 307, headers: { location: '/en' } })
  routes.set('/pt/lab', { status: 308, headers: { location: '/pt/journal' } })
  routes.set('/pt/escrita', { status: 308, headers: { location: '/pt/journal' } })
  routes.set('/robots.txt', { status: 200, headers: { 'content-type': 'text/plain' } })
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
  return routes
}

const fakeFetch = (routes: Map<string, Reply>) => {
  const calls: { url: string; redirect?: string }[] = []
  const fetcher = async (url: string, init?: { redirect?: string }) => {
    calls.push({ url, redirect: init?.redirect })
    const { pathname } = new URL(url)
    const reply = routes.get(pathname) ?? { status: 404 }
    return new Response(reply.body ?? null, { status: reply.status, headers: reply.headers })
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

  it('raiz que responde 200 em vez de redirecionar', async () => {
    const routes = healthy()
    routes.set('/', { status: 200 })
    expect(await failures(routes)).toEqual(['GET / redireciona para /en'])
  })

  it('seção antiga que não redireciona com 308 para o journal', async () => {
    const routes = healthy()
    routes.set('/pt/lab', { status: 307, headers: { location: '/pt/journal' } })
    routes.set('/pt/escrita', { status: 308, headers: { location: '/pt' } })
    expect(await failures(routes)).toEqual([
      'GET /pt/lab redireciona com 308 para /pt/journal',
      'GET /pt/escrita redireciona com 308 para /pt/journal',
    ])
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
    routes.set('/pt/nao-existe', { status: 200 })
    expect(await failures(routes)).toEqual(['GET /pt/nao-existe responde 404'])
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
        new URL(url).pathname === '/pt/lab'
          ? new Promise<Response>((_resolve, reject) => {
              init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
            })
          : fetcher(url, init),
    })
    const failed = results.filter((result) => !result.ok)
    expect(failed).toEqual([
      {
        name: 'GET /pt/lab redireciona com 308 para /pt/journal',
        ok: false,
        detail: 'tempo esgotado em /pt/lab',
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
