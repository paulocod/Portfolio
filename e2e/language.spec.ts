import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'

test('trocar de idioma mantém o caminho, a query e o hash', async ({ page }) => {
  await page.goto('/pt/experiencia?vista=teste#main-content')

  const english = page.locator('a.lang-switch__link[lang="en"]:visible').first()
  await hydrated(english)
  await english.click()

  await expect(page).toHaveURL(/\/en\/experiencia\?vista=teste#main-content$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
