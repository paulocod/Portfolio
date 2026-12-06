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

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('o cargo fechado esconde o corpo e o details abre pelo summary', async ({ page }) => {
    await page.goto('/pt/experiencia')
    const closed = page.locator('details').nth(1)
    await expect(closed).not.toHaveAttribute('open', '')
    const body = closed.locator('+ div')
    await expect(body).toBeHidden()
    await closed.locator('summary').click()
    await expect(body).toBeVisible()
  })

  test('o cargo atual já vem aberto', async ({ page }) => {
    await page.goto('/pt/experiencia')
    await expect(page.locator('details[open] + div').first()).toBeVisible()
  })
})

test('com JavaScript, o corpo fechado some, o aberto aparece e o botão ocupa a linha', async ({
  page,
}) => {
  await page.goto('/pt/experiencia')
  const buttons = page.getByRole('main').getByRole('heading', { level: 2 }).getByRole('button')
  await hydrated(buttons.first())
  const count = await buttons.count()
  for (let index = 0; index < count; index += 1) {
    const button = buttons.nth(index)
    const body = page.locator(`#${await button.getAttribute('aria-controls')}`)
    const expanded = (await button.getAttribute('aria-expanded')) === 'true'
    if (expanded) await expect(body).toBeVisible()
    else await expect(body).toBeHidden()
  }
  const box = await buttons.first().boundingBox()
  const heading = await page
    .getByRole('main')
    .getByRole('heading', { level: 2 })
    .first()
    .boundingBox()
  expect(box?.width).toBe(heading?.width)
})
