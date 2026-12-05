import { expect, test } from 'playwright/test'
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import { hydrated } from './hydration'
import { menuDialog, openMenuButton, themeToggle } from './ui'

test.use({ reducedMotion: 'no-preference' })

test.describe('no desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('clicar num item do menu troca a página com a cortina e deixa a nova usável', async ({
    page,
  }) => {
    await page.goto('/pt')
    await hydrated(themeToggle(page))

    await page
      .getByRole('navigation', { name: layout.NavLabel })
      .getByRole('link', { name: layout.Nav.about })
      .click()

    await expect(page).toHaveURL(/\/pt\/sobre$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: layout.NavLabel }).locator('a[aria-current="page"]'),
    ).toHaveText(layout.Nav.about)
    await expect(page.getByRole('main')).toBeFocused()

    await page
      .getByRole('navigation', { name: layout.NavLabel })
      .getByRole('link', { name: layout.Nav.projects })
      .click()
    await expect(page).toHaveURL(/\/pt\/projetos$/)
  })

  test('voltar depois de navegar leva à página anterior', async ({ page }) => {
    await page.goto('/pt')
    await hydrated(themeToggle(page))
    await page
      .getByRole('navigation', { name: layout.NavLabel })
      .getByRole('link', { name: layout.Nav.about })
      .click()
    await expect(page).toHaveURL(/\/pt\/sobre$/)

    await page.goBack()
    await expect(page).toHaveURL(/\/pt$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})

test.describe('no celular', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('o menu abre, leva a outra página e fecha sozinho', async ({ page }) => {
    await page.goto('/pt')
    const open = openMenuButton(page)
    await hydrated(open)
    await open.click()

    await menuDialog(page).getByRole('link', { name: layout.Nav.projects }).click()

    await expect(page).toHaveURL(/\/pt\/projetos$/)
    await expect(menuDialog(page)).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
