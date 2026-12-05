import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'

test('o cargo abre e fecha pelo teclado com o foco no botão, e clicar no corpo sem seleção fecha', async ({
  page,
}) => {
  await page.goto('/pt/experiencia')

  const button = page
    .getByRole('main')
    .getByRole('heading', { level: 2 })
    .getByRole('button')
    .first()
  await hydrated(button)
  const body = page.locator(`#${await button.getAttribute('aria-controls')}`)
  const start = await button.getAttribute('aria-expanded')
  const other = start === 'true' ? 'false' : 'true'

  await button.focus()
  await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', other)
  await expect(button).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', start ?? 'false')
  await expect(button).toBeFocused()

  if (start !== 'true') await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await body.click({ position: { x: 2, y: 2 } })
  await expect(button).toHaveAttribute('aria-expanded', 'false')
})
