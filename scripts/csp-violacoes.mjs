import { chromium } from 'playwright'
import {
  cspRoutes,
  exitCodeFor,
  formatViolations,
  groupViolations,
  installCspCollector,
  MOBILE_WIDTH,
  responseProblems,
  THEMES,
  VIDEO_ROUTE,
  WIDTHS,
} from './csp-violacoes-checks.mjs'
import { sitemapPaths } from './smoke-checks.mjs'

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

const sitemap = await fetch(urlFor('/sitemap.xml'))
if (!sitemap.ok) {
  process.stderr.write(`sitemap respondeu ${sitemap.status} em ${base}\n`)
  process.exit(1)
}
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
      for (const route of routes) {
        try {
          const response = await page.goto(urlFor(route), {
            waitUntil: 'load',
            timeout: TIMEOUT_MS,
          })
          for (const problem of responseProblems(
            route,
            response && { status: response.status(), headers: await response.allHeaders() },
          )) {
            failures.push(`${problem} (${theme}/${width})`)
          }
          await page.waitForTimeout(SETTLE_MS)
          if (width === MOBILE_WIDTH) await toggleMenu(page)
          if (route === VIDEO_ROUTE) await playVideo(page)
          const events = await page.evaluate(() => window.__csp ?? [])
          for (const event of events) records.push({ ...event, route, theme, width })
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
