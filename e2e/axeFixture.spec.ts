import { expect, test } from 'playwright/test'
import { violationsOf } from './axe'

test('o axe aponta uma imagem sem alt', async ({ page }) => {
  await page.setContent(
    '<!doctype html><html lang="pt"><title>t</title><main><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></main></html>',
  )

  const violations = await violationsOf(page)

  expect(violations.map((violation) => violation.id)).toContain('image-alt')
})

test('o axe não aponta nada numa página correta', async ({ page }) => {
  await page.setContent(
    '<!doctype html><html lang="pt"><title>t</title><main><h1>Título</h1><img alt="Descrição" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></main></html>',
  )

  expect(await violationsOf(page)).toEqual([])
})
