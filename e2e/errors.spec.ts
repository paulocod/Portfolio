import { expect, test } from 'playwright/test'

const PAGE_FAILURE = `
  const observe = IntersectionObserver.prototype.observe
  IntersectionObserver.prototype.observe = function (target) {
    if (target instanceof SVGSVGElement) throw new Error('falha de teste na página')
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

for (const [locale, heading, retry] of [
  ['pt', 'Algo quebrou por aqui.', 'Tentar de novo'],
  ['en', 'Something broke here.', 'Try again'],
] as const) {
  test(`erro numa página mostra o error.tsx em ${locale}, com o cabeçalho do site`, async ({
    page,
  }) => {
    await page.addInitScript(PAGE_FAILURE)
    await page.goto(`/${locale}`)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.getByRole('button', { name: retry })).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('link', { name: /Home/ }).last()).toHaveAttribute(
      'href',
      `/${locale}`,
    )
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
