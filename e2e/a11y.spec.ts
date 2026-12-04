import { expect, test } from 'playwright/test'
import { violationsOf } from './axe'
import { hydrated } from './hydration'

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

type Known = { rule: string; target: string }

const KNOWN: Record<string, Known> = {
  '/projetos/plataforma-de-servicos': {
    rule: 'landmark-complementary-is-top-level',
    target: 'aside',
  },
  '/journal/observabilidade-na-pratica': {
    rule: 'landmark-complementary-is-top-level',
    target: 'aside',
  },
}

for (const theme of THEMES) {
  test.describe(`axe no tema ${theme}`, () => {
    test.use({ colorScheme: theme, viewport: { width: 1280, height: 800 } })

    for (const locale of LOCALES) {
      for (const path of PATHS) {
        const route = `/${locale}${path}`
        const known = KNOWN[path]

        test(`${route} não tem violação além das conhecidas`, async ({ page }) => {
          await page.goto(route)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          await hydrated(page.locator('[data-toggle="theme"]:visible').first())

          const violations = await violationsOf(page)

          const isKnown = (rule: string, target: unknown[]) =>
            known !== undefined && rule === known.rule && target.join(' ') === known.target

          expect(
            violations
              .map(({ id, help, nodes }) => ({
                id,
                help,
                alvos: nodes.map((node) => node.target).filter((target) => !isKnown(id, target)),
              }))
              .filter(({ alvos }) => alvos.length > 0),
          ).toEqual([])

          const found = violations
            .flatMap(({ id, nodes }) => nodes.map((node) => ({ id, target: node.target })))
            .filter(({ id, target }) => isKnown(id, target))
          expect(found).toHaveLength(known ? 1 : 0)
        })
      }
    }
  })
}
