import { expect, test } from 'playwright/test'
import layout from '../src/messages/pt/Layout.json'
import { hydrated } from './hydration'

const THEMES = ['dark', 'light'] as const

const decorationOf = (link: import('playwright/test').Locator) =>
  link.evaluate((element) => {
    const label = element.querySelector('.mobile-menu__label') ?? element
    return getComputedStyle(label).textDecorationLine
  })

for (const theme of THEMES) {
  test.describe(`marca da página atual no tema ${theme}`, () => {
    test.use({ colorScheme: theme })

    test.describe('menu mobile', () => {
      test.use({ viewport: { width: 390, height: 844 } })

      const openMenu = async (page: import('playwright/test').Page, path: string) => {
        await page.goto(path)
        const open = page.getByRole('button', { name: layout.MenuOpen })
        await hydrated(open)
        await open.click()
        await expect(page.locator('.mobile-menu__nav a[aria-current="page"]')).toBeVisible()
      }

      test('o item atual tem sublinhado e os outros não', async ({ page }) => {
        await openMenu(page, '/pt/sobre')

        const current = page.locator('.mobile-menu__nav a[aria-current="page"]')
        const others = page.locator('.mobile-menu__nav a:not([aria-current="page"])')

        expect(await decorationOf(current)).toContain('underline')
        for (const link of await others.all()) {
          expect(await decorationOf(link)).not.toContain('underline')
        }
      })

      test('o Contato em /contato tem sublinhado', async ({ page }) => {
        await openMenu(page, '/pt/contato')

        const current = page.locator('.mobile-menu__nav a[aria-current="page"]')

        await expect(current).toHaveCount(1)
        expect(await decorationOf(current)).toContain('underline')
      })
    })

    test.describe('navegação do desktop', () => {
      test.use({ viewport: { width: 1280, height: 800 } })

      test('o link atual tem negrito e barra', async ({ page }) => {
        await page.goto('/pt/sobre')
        const current = page.locator('.site-nav__link[aria-current="page"]')
        await hydrated(current)

        const mark = await current.evaluate((element) => ({
          weight: getComputedStyle(element).fontWeight,
          bar: getComputedStyle(element, '::after').content,
        }))

        expect(Number(mark.weight)).toBeGreaterThanOrEqual(700)
        expect(mark.bar).not.toBe('none')
      })

      test('o Contato em /contato tem sublinhado', async ({ page }) => {
        await page.goto('/pt/contato')
        const cta = page.locator('.site-cta[aria-current="page"]')
        await hydrated(cta)

        expect(await decorationOf(cta)).toContain('underline')
      })
    })
  })
}
