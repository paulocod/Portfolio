import { expect, type Locator, type Page, test } from 'playwright/test'
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import { hydrated } from './hydration'

const THEMES = ['dark', 'light'] as const

const underlined = (link: Locator) =>
  link.evaluate((element) => {
    const label = element.querySelector('.mobile-menu__label') ?? element
    return [element, label].some((node) =>
      getComputedStyle(node).textDecorationLine.includes('underline'),
    )
  })

const navMark = (link: Locator) =>
  link.evaluate((element) => {
    const bar = getComputedStyle(element, '::after')
    return {
      weight: Number(getComputedStyle(element).fontWeight),
      bar: bar.content !== 'none' && Number.parseFloat(bar.height) > 0,
    }
  })

for (const theme of THEMES) {
  test.describe(`marca da página atual no tema ${theme}`, () => {
    test.use({ colorScheme: theme })

    test.describe('menu mobile', () => {
      test.use({ viewport: { width: 390, height: 844 } })

      const openMenu = async (page: Page, path: string) => {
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

        expect(await underlined(current)).toBe(true)
        expect(await others.count()).toBeGreaterThan(0)
        for (const link of await others.all()) {
          expect(await underlined(link)).toBe(false)
        }
      })

      test('o Contato em /contato tem sublinhado', async ({ page }) => {
        await openMenu(page, '/pt/contato')

        const current = page.locator('.mobile-menu__nav a[aria-current="page"]')

        await expect(current).toHaveCount(1)
        expect(await underlined(current)).toBe(true)
      })
    })

    test.describe('navegação do desktop', () => {
      test.use({ viewport: { width: 1280, height: 800 } })

      test('o link atual tem negrito e barra e os outros não', async ({ page }) => {
        await page.goto('/pt/sobre')
        const current = page.locator('.site-nav__link[aria-current="page"]')
        const others = page.locator('.site-nav__link:not([aria-current="page"])')
        await hydrated(current)

        const mark = await navMark(current)

        expect(mark.weight).toBeGreaterThanOrEqual(700)
        expect(mark.bar).toBe(true)
        expect(await others.count()).toBeGreaterThan(0)
        for (const link of await others.all()) {
          const other = await navMark(link)
          expect(other.weight).toBeLessThan(700)
          expect(other.bar).toBe(false)
        }
      })

      test('o Contato em /contato tem sublinhado', async ({ page }) => {
        await page.goto('/pt/contato')
        const cta = page.locator('.site-cta[aria-current="page"]')
        await hydrated(cta)

        expect(await underlined(cta)).toBe(true)
      })
    })
  })
}
