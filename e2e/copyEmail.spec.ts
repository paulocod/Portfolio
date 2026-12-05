import { expect, test } from 'playwright/test'
import { contactLinks } from '../src/lib/content/contactLinks'
import { hydrated } from './hydration'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

test('copiar o e-mail põe o endereço na área de transferência e avisa', async ({ page }) => {
  await page.goto('/pt/contato')

  const copy = page.getByRole('button', { name: /^(Copiar e-mail|Copiado)/ })
  await hydrated(copy)
  await expect(async () => {
    await copy.click()
    await expect(copy).toContainText('Copiado', { timeout: 1000 })
  }).toPass({ intervals: [250, 500, 1000], timeout: 10_000 })

  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toBe(contactLinks.email.replace('mailto:', ''))
})
