import { expect, test } from 'playwright/test'
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import { hydrated } from './hydration'

test('trocar de idioma mantém o caminho, a query e o hash', async ({ page }) => {
  await page.goto('/pt/experiencia?vista=teste#main-content')

  const english = page
    .getByRole('link', { name: layout.LanguageEn })
    .filter({ visible: true })
    .first()
  await hydrated(english)
  await english.click()

  await expect(page).toHaveURL(/\/en\/experiencia\?vista=teste#main-content$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
