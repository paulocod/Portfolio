import { expect, test } from 'playwright/test'

const SIZES = [
  { name: 'laptop', width: 1280 },
  { name: 'mobile', width: 390 },
]

const fillOf = (page: import('playwright/test').Page) =>
  page
    .locator('[data-state]')
    .filter({ has: page.locator('ol') })
    .locator('> span')
    .nth(1)

const stateAndTransform = (fill: ReturnType<typeof fillOf>) =>
  fill.evaluate(
    (element) =>
      `${element.parentElement?.getAttribute('data-state')}|${getComputedStyle(element).transform}`,
  )

test.describe('trilha da home', () => {
  test.use({ reducedMotion: 'no-preference' })

  for (const { name, width } of SIZES) {
    test(`${name}: sem hidratar, o preenchimento aparece sozinho em 3s`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.route('**/_next/static/**/*.js', (route) => route.abort())
      await page.goto('/pt')
      const fill = fillOf(page)

      await expect.poll(() => stateAndTransform(fill)).toMatch(/^pending\|matrix\(.*0.*\)$/)
      expect(await stateAndTransform(fill)).not.toContain('matrix(1, 0, 0, 1, 0, 0)')
      await expect
        .poll(() => stateAndTransform(fill), { timeout: 5000 })
        .toBe('pending|matrix(1, 0, 0, 1, 0, 0)')
    })

    test(`${name}: ao entrar na tela o preenchimento anima até o fim`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/pt')
      const fill = fillOf(page)

      await expect.poll(() => stateAndTransform(fill)).toMatch(/^armed\|/)
      await fill.scrollIntoViewIfNeeded()
      await expect
        .poll(() => stateAndTransform(fill), { timeout: 5000 })
        .toBe('shown|matrix(1, 0, 0, 1, 0, 0)')
    })
  }
})
