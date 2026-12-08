import { expect, type Page, test } from 'playwright/test'
import journal from '../src/messages/pt/Journal.json' with { type: 'json' }
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import { VIDEO_SLUG } from './journalContent'
import { menuDialog, openMenuButton, themeToggle } from './ui'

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
const VIDEO_ROUTE = VIDEO_SLUG ? `/pt/journal/${VIDEO_SLUG}` : undefined
const SEARCH_ROUTE = '/pt/journal'
const SEARCH_TERM = 'idempotencia'
const THEME_ROUTE = '/pt'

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
  const routes = [
    ...new Set([
      ...sitemap,
      ...NOT_FOUND_ROUTES,
      ...QUERY_ROUTES,
      ...(VIDEO_ROUTE ? [VIDEO_ROUTE] : []),
    ]),
  ]
  for (const route of routes) {
    const response = await page.goto(route, { waitUntil: 'networkidle' })
    expect.soft(response?.headers()['content-security-policy'], `${route}: sem CSP`).toBeTruthy()
    if (NOT_FOUND_ROUTES.includes(route)) {
      expect.soft(response?.status(), `${route}: status`).toBe(404)
    }
    expect.soft(describeViolations(await violations(page)), route).toEqual([])
  }
})

test('tocar o vídeo do artigo não viola a CSP', async ({ page }) => {
  test.skip(!VIDEO_ROUTE, 'sem vídeo publicado no Journal')
  await page.goto(VIDEO_ROUTE as string)
  await page.getByRole('link', { name: /^Assistir ao vídeo:/ }).click()
  await page.locator('iframe').first().waitFor({ state: 'attached' })
  await page.waitForLoadState('networkidle')
  expect(describeViolations(await violations(page))).toEqual([])
})

test('trocar o tema duas vezes não viola a CSP', async ({ page }) => {
  await page.goto(THEME_ROUTE)
  const button = themeToggle(page)
  for (const _round of [1, 2]) {
    const before = await page.evaluate(() => document.documentElement.dataset.theme)
    await button.click()
    await page.waitForFunction(
      (previous) => document.documentElement.dataset.theme !== previous,
      before,
    )
  }
  await page.waitForLoadState('networkidle')
  expect(describeViolations(await violations(page))).toEqual([])
})

test('buscar no journal não viola a CSP', async ({ page }) => {
  await page.goto(SEARCH_ROUTE)
  const input = page.getByRole('searchbox', { name: journal.SearchLabel })
  await input.fill(SEARCH_TERM)
  await Promise.all([page.waitForURL(/q=/), input.press('Enter')])
  await page.waitForLoadState('networkidle')
  expect(describeViolations(await violations(page))).toEqual([])
})

test.describe('no celular', () => {
  test.use({ viewport: { width: 390, height: 900 } })

  test('abrir e fechar o menu não viola a CSP', async ({ page }) => {
    await page.goto(THEME_ROUTE)
    await openMenuButton(page).click()
    await menuDialog(page).waitFor({ state: 'visible' })
    await menuDialog(page).getByRole('button', { name: layout.MenuClose }).click()
    await menuDialog(page).waitFor({ state: 'hidden' })
    expect(describeViolations(await violations(page))).toEqual([])
  })
})
