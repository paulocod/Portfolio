import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'

test.use({ colorScheme: 'dark' })

test('o tema escolhido persiste depois de recarregar', async ({ page }) => {
  await page.goto('/pt')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')

  const toggle = page.locator('[data-toggle="theme"]:visible').first()
  await hydrated(toggle)
  await toggle.click()
  await expect(html).toHaveAttribute('data-theme', 'light')

  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})
