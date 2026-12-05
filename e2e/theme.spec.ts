import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'
import { themeToggle } from './ui'

test.use({ colorScheme: 'dark' })

test('o tema escolhido persiste depois de recarregar', async ({ page }) => {
  await page.goto('/pt')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')

  const toggle = themeToggle(page)
  await hydrated(toggle)
  await toggle.click()
  await expect(html).toHaveAttribute('data-theme', 'light')

  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})
