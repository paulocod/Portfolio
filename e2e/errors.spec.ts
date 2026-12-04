import { expect, test } from 'playwright/test'

const PAGE_FAILURE = `
  const observe = IntersectionObserver.prototype.observe
  let failed = false
  IntersectionObserver.prototype.observe = function (target) {
    if (target instanceof SVGSVGElement && !failed) {
      failed = true
      throw new Error('falha de teste na página')
    }
    return observe.call(this, target)
  }
`

const LAYOUT_FAILURE = `
  const original = window.matchMedia.bind(window)
  window.matchMedia = (query) => {
    if (query.includes('pointer: fine')) throw new Error('falha de teste no layout')
    return original(query)
  }
`

test.use({ colorScheme: 'dark', reducedMotion: 'no-preference' })

for (const [locale, heading, retry, home] of [
  ['pt', 'Algo quebrou por aqui.', 'Tentar de novo', 'ou voltar à Home'],
  ['en', 'Something broke here.', 'Try again', 'or back to Home'],
] as const) {
  test(`erro numa página mostra o error.tsx em ${locale}, com o cabeçalho do site`, async ({
    page,
  }) => {
    await page.addInitScript(PAGE_FAILURE)
    await page.goto(`/${locale}`)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.getByRole('button', { name: retry })).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: home })).toHaveAttribute(
      'href',
      `/${locale}`,
    )
    await page.getByRole('button', { name: retry }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Paulo Campos' })).toBeVisible()
    await expect(page.getByRole('button', { name: retry })).toHaveCount(0)
  })

  test(`erro no layout mostra o global-error em ${locale}, sem o cabeçalho do site`, async ({
    page,
  }) => {
    await page.addInitScript(LAYOUT_FAILURE)
    await page.goto(`/${locale}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: retry })).toBeVisible()
    await expect(page.getByRole('banner')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
  })
}

test('o global-error segue o tema claro do sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.addInitScript(LAYOUT_FAILURE)
  await page.goto('/en')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
