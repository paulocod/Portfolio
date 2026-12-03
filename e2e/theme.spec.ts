import { expect, test } from 'playwright/test'

test.use({ colorScheme: 'dark' })

test('o tema escolhido persiste depois de recarregar', async ({ page }) => {
  await page.goto('/pt')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')

  await page.locator('[data-toggle="theme"]:visible').first().click()
  await expect(html).toHaveAttribute('data-theme', 'light')

  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
})
