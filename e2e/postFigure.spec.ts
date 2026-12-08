import { expect, test } from 'playwright/test'

test.use({ viewport: { width: 1280, height: 800 } })

test('as figuras pequenas do post não passam de 360px de largura', async ({ page }) => {
  await page.goto('/pt/journal/desenvolvedor-multifuncional')
  const small = page.locator('figure[data-size="small"]')
  await expect(small).toHaveCount(2)
  for (const figure of await small.all()) {
    const box = await figure.boundingBox()
    expect(box?.width).toBeGreaterThan(0)
    expect(box?.width).toBeLessThanOrEqual(360)
  }
  const regular = await page.locator('figure:not([data-size])').first().boundingBox()
  expect(regular?.width).toBeGreaterThan(360)
})
