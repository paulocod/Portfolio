import { expect, test } from 'playwright/test'
import projects from '../src/messages/pt/Projects.json' with { type: 'json' }
import { hydrated } from './hydration'
import { themeToggle } from './ui'

const countOf = async (page: import('playwright/test').Page) => {
  const text = (await page.getByText(/^\d+ projetos?$/).textContent()) ?? ''
  return Number.parseInt(text, 10)
}

test('filtrar por tema muda a URL, marca o filtro e reduz a lista; Todos volta ao total', async ({
  page,
}) => {
  await page.goto('/pt/projetos')
  await hydrated(themeToggle(page))
  const total = await countOf(page)
  expect(total).toBeGreaterThan(1)

  await page.getByRole('button', { name: projects.Themes.mobile }).click()

  await expect(page).toHaveURL(/\?tema=mobile(#|$)/)
  await expect(page.getByRole('button', { name: projects.Themes.mobile })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const filtered = await countOf(page)
  expect(filtered).toBeGreaterThan(0)
  expect(filtered).toBeLessThan(total)

  await page.getByRole('button', { name: projects.Themes.all }).click()

  await expect(page).not.toHaveURL(/tema=/)
  expect(await countOf(page)).toBe(total)
})

test('trocar a vista mantém o filtro', async ({ page }) => {
  await page.goto('/pt/projetos?tema=mobile')
  await hydrated(themeToggle(page))

  await page.getByRole('button', { name: projects.ViewList }).click()

  await expect(page).toHaveURL(/tema=mobile/)
  await expect(page).toHaveURL(/vista=lista/)
})
