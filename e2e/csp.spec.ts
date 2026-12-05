import { expect, type Page, test } from 'playwright/test'

type Violation = {
  violatedDirective: string
  blockedURI: string
  sourceFile: string
  disposition: string
}

type CspWindow = Window & { __csp?: Violation[] }

const NOT_FOUND_ROUTES = ['/pt/nao-existe', '/en/nao-existe']
const QUERY_ROUTES = [
  '/pt/journal?vista=lista',
  '/pt/journal?q=idempotencia',
  '/pt/projetos?vista=lista',
]
const VIDEO_ROUTE = '/pt/journal/entrega-pelo-menos-uma-vez'
const SEARCH_ROUTE = '/pt/journal'
const SEARCH_TERM = 'idempotencia'
const THEME_ROUTE = '/pt'
const SETTLE_MS = 500

test.use({ reducedMotion: 'no-preference' })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const scope = window as CspWindow
    scope.__csp = []
    scope.addEventListener(
      'securitypolicyviolation',
      (event) => {
        scope.__csp?.push({
          violatedDirective: event.violatedDirective,
          blockedURI: event.blockedURI,
          sourceFile: event.sourceFile,
          disposition: event.disposition,
        })
      },
      true,
    )
  })
})

const violations = (page: Page) => page.evaluate(() => (window as CspWindow).__csp ?? [])

const describeViolations = (found: Violation[]) =>
  found.map((item) => `${item.violatedDirective} ${item.blockedURI || 'inline'}`)

const sitemapPaths = (xml: string) =>
  [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => new URL(match[1] ?? '').pathname)

test('o coletor registra uma violação provocada de propósito', async ({ page }) => {
  await page.goto('/pt')
  await page.evaluate(() => {
    const image = new Image()
    image.src = 'https://example.com/fora-da-csp.png'
  })
  await expect.poll(async () => (await violations(page)).length).toBe(1)
})

test('nenhuma rota do site viola a CSP, e todas a trazem no cabeçalho', async ({
  page,
  request,
}) => {
  test.setTimeout(180_000)
  const sitemap = sitemapPaths(await (await request.get('/sitemap.xml')).text())
  const routes = [...new Set([...sitemap, ...NOT_FOUND_ROUTES, ...QUERY_ROUTES, VIDEO_ROUTE])]
  for (const route of routes) {
    const response = await page.goto(route, { waitUntil: 'load' })
    await page.waitForTimeout(SETTLE_MS)
    expect.soft(response?.headers()['content-security-policy'], `${route}: sem CSP`).toBeTruthy()
    if (NOT_FOUND_ROUTES.includes(route)) {
      expect.soft(response?.status(), `${route}: status`).toBe(404)
    }
    expect.soft(describeViolations(await violations(page)), route).toEqual([])
  }
})

test('tocar o vídeo do artigo não viola a CSP', async ({ page }) => {
  await page.goto(VIDEO_ROUTE)
  await page.locator('.post-video__play').first().click()
  await page.locator('iframe.post-video__frame').first().waitFor({ state: 'attached' })
  await page.waitForTimeout(SETTLE_MS * 2)
  expect(describeViolations(await violations(page))).toEqual([])
})

test('trocar o tema duas vezes não viola a CSP', async ({ page }) => {
  await page.goto(THEME_ROUTE)
  const button = page.locator('[data-toggle="theme"]:visible').first()
  for (const _round of [1, 2]) {
    const before = await page.evaluate(() => document.documentElement.dataset.theme)
    await button.click()
    await page.waitForFunction(
      (previous) => document.documentElement.dataset.theme !== previous,
      before,
    )
    await page.waitForTimeout(SETTLE_MS)
  }
  expect(describeViolations(await violations(page))).toEqual([])
})

test('buscar no journal não viola a CSP', async ({ page }) => {
  await page.goto(SEARCH_ROUTE)
  const input = page.locator('.journal__filters input[name="q"]').first()
  await input.fill(SEARCH_TERM)
  await Promise.all([page.waitForURL(/q=/), input.press('Enter')])
  await page.waitForLoadState('load')
  await page.waitForTimeout(SETTLE_MS)
  expect(describeViolations(await violations(page))).toEqual([])
})

test.describe('no celular', () => {
  test.use({ viewport: { width: 390, height: 900 } })

  test('abrir e fechar o menu não viola a CSP', async ({ page }) => {
    await page.goto(THEME_ROUTE)
    await page.locator('[aria-controls="menu-principal"]').click()
    await page.locator('#menu-principal').waitFor({ state: 'visible' })
    await page.locator('#menu-principal .mobile-menu__close').click()
    await page.locator('#menu-principal').waitFor({ state: 'hidden' })
    expect(describeViolations(await violations(page))).toEqual([])
  })
})
