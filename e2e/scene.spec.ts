import { expect, test } from 'playwright/test'

test.describe('cena isométrica da home', () => {
  test.use({ reducedMotion: 'reduce' })

  test('no plano estático o SVG fica opaco mesmo com um appear velho no palco', async ({
    page,
  }) => {
    await page.goto('/pt')
    const stage = page.locator('[data-plan="static"]')
    await expect(stage).toHaveCount(1)
    await stage.evaluate((element) => element.style.setProperty('--iso-appear', '1'))
    const fallback = stage.getByRole('img').locator('xpath=..')
    await expect(fallback).toHaveCSS('opacity', '1')
  })
})

test.describe('cena isométrica com movimento', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('o wrapper do canvas não pega o ponteiro', async ({ page }) => {
    await page.goto('/pt')
    const wrapper = page
      .locator('[data-plan]:not([data-plan="static"]) canvas')
      .locator('xpath=ancestor::*[@aria-hidden="true"][1]')
    await expect(wrapper).toHaveCSS('pointer-events', 'none')
  })
})
