import { expect, test } from 'playwright/test'
import contact from '../src/messages/pt/Contact.json' with { type: 'json' }

const PAGES = ['/pt', '/pt/contato']

for (const path of PAGES) {
  test.describe(`${path} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false })

    test('o botão de copiar fica escondido e o e-mail segue como link', async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('button', { name: contact.Copy })).toHaveCount(0)
      await expect(page.getByRole('link', { name: /@/ }).first()).toBeVisible()
    })
  })
}

test('/pt/contato com JavaScript mostra o botão de copiar', async ({ page }) => {
  await page.goto('/pt/contato')
  await expect(page.getByRole('button', { name: contact.Copy })).toBeVisible()
})
