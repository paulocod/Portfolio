import { expect, test } from 'playwright/test'
import { violationsOf } from './axe'
import { hydrated } from './hydration'
import { VIDEO_SLUG } from './journalContent'
import { themeToggle } from './ui'

const LOCALES = ['pt', 'en']
const EN_PATHS = [
  '',
  '/projetos',
  '/journal',
  '/journal/10-conceitos-modernos-em-javascript',
  '/ai-policy',
]
const THEMES = ['dark', 'light'] as const
const PATHS = [
  '',
  '/sobre',
  '/experiencia',
  '/projetos',
  '/contato',
  '/journal',
  ...(VIDEO_SLUG ? [`/journal/${VIDEO_SLUG}`] : []),
  '/journal/10-conceitos-modernos-em-javascript',
  '/ai-policy',
]

for (const theme of THEMES) {
  test.describe(`axe no tema ${theme}`, () => {
    test.use({ colorScheme: theme, viewport: { width: 1280, height: 800 } })

    for (const locale of LOCALES) {
      for (const path of locale === 'en' ? EN_PATHS : PATHS) {
        const route = `/${locale}${path}`

        test(`${route} não tem violação`, async ({ page }) => {
          await page.goto(route)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          await hydrated(themeToggle(page))

          const violations = await violationsOf(page)

          expect(
            violations.map(({ id, help, nodes }) => ({
              id,
              help,
              alvos: nodes.map((node) => node.target),
            })),
          ).toEqual([])
        })
      }
    }
  })
}
