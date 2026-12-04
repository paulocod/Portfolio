import { expect, test } from 'playwright/test'
import { violationsOf } from './axe'

const LOCALES = ['pt', 'en']
const THEMES = ['dark', 'light'] as const
const PATHS = [
  '',
  '/sobre',
  '/experiencia',
  '/projetos',
  '/projetos/plataforma-de-servicos',
  '/contato',
  '/journal',
  '/journal/observabilidade-na-pratica',
]

const KNOWN: Record<string, string[]> = {
  '/projetos/plataforma-de-servicos': ['landmark-complementary-is-top-level'],
  '/journal/observabilidade-na-pratica': ['landmark-complementary-is-top-level'],
}

for (const theme of THEMES) {
  test.describe(`axe no tema ${theme}`, () => {
    test.use({ colorScheme: theme, viewport: { width: 1280, height: 800 } })

    for (const locale of LOCALES) {
      for (const path of PATHS) {
        const route = `/${locale}${path}`
        const known = KNOWN[path] ?? []

        test(`${route} não tem violação além das conhecidas`, async ({ page }) => {
          await page.goto(route)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)

          const violations = await violationsOf(page)

          expect(
            violations
              .filter(({ id }) => !known.includes(id))
              .map(({ id, help, nodes }) => ({
                id,
                help,
                alvos: nodes.map((node) => node.target),
              })),
          ).toEqual([])
          expect(violations.map(({ id }) => id).filter((id) => known.includes(id))).toEqual(known)
        })
      }
    }
  })
}
