import { expect, test } from 'playwright/test'
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import { hydrated } from './hydration'

test.use({ viewport: { width: 1280, height: 800 } })

test('a navegação marca só a página atual, com peso e barra', async ({ page }) => {
  await page.goto('/pt/sobre')
  const nav = page.getByRole('navigation', { name: layout.NavLabel })
  const current = nav.locator('a[aria-current="page"]')
  await hydrated(current)
  await expect(current).toHaveText(layout.Nav.about)

  const mark = (link: typeof current) =>
    link.evaluate((element) => ({
      weight: Number(getComputedStyle(element).fontWeight),
      bar: getComputedStyle(element, '::after').content !== 'none',
    }))

  const marked = await mark(current)
  expect(marked.weight).toBeGreaterThanOrEqual(700)
  expect(marked.bar).toBe(true)

  const other = await mark(nav.getByRole('link', { name: layout.Nav.projects }))
  expect(other.weight).toBeLessThan(700)
  expect(other.bar).toBe(false)
})
