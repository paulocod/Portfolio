import { expect, type Page, test } from 'playwright/test'
import { LOCALES, PAGES, THEMES, VIEWPORTS } from './pages'

const loadLazyContent = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    window.scrollTo(0, 0)
    await document.fonts.ready
  })
}

for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
  for (const theme of THEMES) {
    test.describe(`${viewportName} ${theme}`, () => {
      test.use({ viewport, colorScheme: theme })

      for (const locale of LOCALES) {
        for (const { name, path } of PAGES) {
          test(`${locale} ${name}`, async ({ page }) => {
            await page.goto(`/${locale}${path}`)
            await loadLazyContent(page)
            await expect(page).toHaveScreenshot(`${viewportName}-${theme}-${locale}-${name}.png`, {
              fullPage: true,
            })
          })
        }
      }
    })
  }
}
