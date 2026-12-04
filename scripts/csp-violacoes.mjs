import { chromium } from 'playwright'
import {
  cspRoutes,
  exitCodeFor,
  formatViolations,
  groupViolations,
  installCspCollector,
  MOBILE_WIDTH,
  responseProblems,
  SEARCH_ROUTE,
  SEARCH_TERM,
  THEME_ROUTE,
  THEMES,
  VIDEO_ROUTE,
  WIDTHS,
} from './csp-violacoes-checks.mjs'

const base = process.env.CSP_BASE || 'http://localhost:3000'
const SETTLE_MS = 800
const TIMEOUT_MS = 30000

const urlFor = (path) => new URL(path, base.endsWith('/') ? base : `${base}/`).href

const toggleMenu = async (page) => {
  const opener = page.locator('[aria-controls="menu-principal"]')
  if (!(await opener.isVisible())) return
  await opener.click()
  await page.locator('#menu-principal').waitFor({ state: 'visible', timeout: TIMEOUT_MS })
  await page.locator('#menu-principal .mobile-menu__close').click()
  await page.locator('#menu-principal').waitFor({ state: 'hidden', timeout: TIMEOUT_MS })
}

const playVideo = async (page) => {
  await page.locator('.post-video__play').first().click()
  await page
    .locator('iframe.post-video__frame')
    .first()
    .waitFor({ state: 'attached', timeout: TIMEOUT_MS })
  await page.waitForTimeout(SETTLE_MS * 2)
}

const switchThemeTwice = async (page) => {
  const opener = page.locator('[aria-controls="menu-principal"]')
  const openedMenu = (await page.locator('[data-toggle="theme"]:visible').count()) === 0
  if (openedMenu) {
    await opener.click()
    await page.locator('#menu-principal').waitFor({ state: 'visible', timeout: TIMEOUT_MS })
  }
  const button = page.locator('[data-toggle="theme"]:visible').first()
  for (const _round of [1, 2]) {
    const before = await page.evaluate(() => document.documentElement.dataset.theme)
    await button.click()
    await page.waitForFunction(
      (previous) => document.documentElement.dataset.theme !== previous,
      before,
      { timeout: TIMEOUT_MS },
    )
    await page.waitForTimeout(SETTLE_MS)
  }
  if (openedMenu) {
    await page.locator('#menu-principal .mobile-menu__close').click()
    await page.locator('#menu-principal').waitFor({ state: 'hidden', timeout: TIMEOUT_MS })
  }
}

const submitSearch = async (page) => {
  const input = page.locator('.journal__filters input[name="q"]').first()
  await input.fill(SEARCH_TERM)
  const [response] = await Promise.all([
    page.waitForResponse(
      (candidate) =>
        candidate.request().isNavigationRequest() &&
        candidate.request().frame() === page.mainFrame(),
      { timeout: TIMEOUT_MS },
    ),
    input.press('Enter'),
  ])
  await page.waitForLoadState('load', { timeout: TIMEOUT_MS })
  await page.waitForTimeout(SETTLE_MS)
  return response
}

const checkResponse = async (failures, label, response, combo) => {
  const reply = response && { status: response.status(), headers: await response.allHeaders() }
  for (const problem of responseProblems(label, reply)) failures.push(`${problem} (${combo})`)
}

const readEvents = (page) => page.evaluate(() => window.__csp ?? [])

const sitemap = await fetch(urlFor('/sitemap.xml'))
if (!sitemap.ok) {
  process.stderr.write(`sitemap respondeu ${sitemap.status} em ${base}\n`)
  process.exit(1)
}
const sitemapPaths = (xml) =>
  [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => new URL(match[1]).pathname)

const routes = cspRoutes(sitemapPaths(await sitemap.text()))

process.stdout.write(
  `csp em ${base}: ${routes.length} rotas x ${THEMES.length} temas x ${WIDTHS.length} larguras\n\n`,
)

const browser = await chromium.launch()
const records = []
const failures = []

try {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
      })
      await context.addInitScript(installCspCollector)
      const page = await context.newPage()
      const combo = `${theme}/${width}`
      for (const route of routes) {
        try {
          const response = await page.goto(urlFor(route), {
            waitUntil: 'load',
            timeout: TIMEOUT_MS,
          })
          await checkResponse(failures, route, response, combo)
          await page.waitForTimeout(SETTLE_MS)
          if (width === MOBILE_WIDTH) await toggleMenu(page)
          if (route === VIDEO_ROUTE) await playVideo(page)
          if (route === THEME_ROUTE) await switchThemeTwice(page)
          for (const event of await readEvents(page))
            records.push({ ...event, route, theme, width })
          if (route === SEARCH_ROUTE) {
            const label = `${SEARCH_ROUTE} (busca)`
            await checkResponse(failures, label, await submitSearch(page), combo)
            for (const event of await readEvents(page)) {
              records.push({ ...event, route: label, theme, width })
            }
          }
        } catch (error) {
          failures.push(`${route} ${theme}/${width}: ${error.message.split('\n')[0]}`)
        }
      }
      await context.close()
    }
  }
} finally {
  await browser.close()
}

const groups = groupViolations(records)
process.stdout.write(formatViolations(groups))
if (failures.length > 0) {
  process.stdout.write(
    `\n${failures.length} problemas nas respostas ou na navegação\n\n${failures.join('\n')}\n`,
  )
}
process.exitCode = failures.length > 0 ? 1 : exitCodeFor(groups)
