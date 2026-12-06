import { expect, test } from 'playwright/test'
import notFoundEn from '../src/messages/en/NotFound.json' with { type: 'json' }
import notFoundPt from '../src/messages/pt/NotFound.json' with { type: 'json' }

const notFound = { en: notFoundEn, pt: notFoundPt }

test.describe('paginação do journal', () => {
  test('a página 1 volta para o /journal, mantendo os filtros', async ({ page }) => {
    await page.goto('/pt/journal/pagina/1?tipo=artigo')
    await expect(page).toHaveURL(/\/pt\/journal\?tipo=artigo$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('com os posts de hoje não há navegação de páginas', async ({ page }) => {
    await page.goto('/pt/journal')
    await expect(page.getByRole('navigation', { name: 'Paginação' })).toHaveCount(0)
  })

  for (const { locale, path } of [
    { locale: 'pt', path: '/pt/journal/pagina/2' },
    { locale: 'en', path: '/en/journal/pagina/99' },
    { locale: 'pt', path: '/pt/journal/pagina/0' },
    { locale: 'en', path: '/en/journal/pagina/abc' },
    { locale: 'pt', path: '/pt/journal/pagina/2/extra' },
  ] as const) {
    test(`${path} mostra a 404 do site em ${locale}`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(404)
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content')
      expect(`${response?.headers()['x-robots-tag'] ?? ''} ${robots ?? ''}`).toContain('noindex')
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(notFound[locale].Heading)
    })
  }

  test('o /journal/pagina sem número também dá 404', async ({ page }) => {
    const response = await page.goto('/pt/journal/pagina')
    expect(response?.status()).toBe(404)
  })
})
