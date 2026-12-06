import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'
import { themeToggle } from './ui'

const THEME_KEY = 'pc-theme'

test.describe('com o sistema escuro', () => {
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

  test('o tema salvo vale mesmo antes de o JavaScript do site carregar', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'light'), THEME_KEY)
    await page.route('**/_next/static/**', (route) => route.abort())
    await page.goto('/pt')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('outra aba trocando o tema muda esta aba também', async ({ context }) => {
    const first = await context.newPage()
    const second = await context.newPage()
    await first.goto('/pt')
    await second.goto('/pt')
    await hydrated(themeToggle(first))
    await hydrated(themeToggle(second))
    await expect(second.locator('html')).toHaveAttribute('data-theme', 'dark')

    await themeToggle(first).click()
    await expect(first.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(second.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(themeToggle(second)).toHaveAttribute('aria-pressed', 'false')
  })
})

test.describe('com o sistema claro e nada salvo', () => {
  test.use({ colorScheme: 'light' })

  test('a página já abre clara, antes de o JavaScript do site carregar', async ({ page }) => {
    await page.route('**/_next/static/**', (route) => route.abort())
    await page.goto('/pt')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('a escolha salva vence o sistema', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'dark'), THEME_KEY)
    await page.route('**/_next/static/**', (route) => route.abort())
    await page.goto('/pt')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})
