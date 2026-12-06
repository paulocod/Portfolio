import { expect, test } from 'playwright/test'
import enJournal from '../src/messages/en/Journal.json' with { type: 'json' }
import ptJournal from '../src/messages/pt/Journal.json' with { type: 'json' }
import { hydrated } from './hydration'

const SEARCH_PROBLEM = /Content Security Policy|WebAssembly|pagefind/i

test('buscar uma palavra do texto leva ao post, sem violar o CSP', async ({ page }) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && SEARCH_PROBLEM.test(message.text()))
      problems.push(message.text())
  })
  page.on('pageerror', (error) => {
    if (SEARCH_PROBLEM.test(error.message)) problems.push(error.message)
  })

  await page.goto('/pt/journal')
  const field = page.getByRole('searchbox', { name: ptJournal.SearchLabel })
  await hydrated(field)
  await field.pressSequentially('parágrafo')

  const region = page.getByRole('region', { name: ptJournal.BodySearch.Title })
  const link = region.getByRole('link').first()
  await expect(link).toBeVisible()
  await expect(region.locator('mark').first()).toBeVisible()
  const href = await link.getAttribute('href')
  expect(href).toMatch(/^\/pt\/journal\/[a-z0-9-]+$/)

  await link.click()
  await expect(page).toHaveURL(href as string)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(problems).toEqual([])
})

test('em inglês, os resultados vêm do índice em inglês', async ({ page }) => {
  await page.goto('/en/journal')
  const field = page.getByRole('searchbox', { name: enJournal.SearchLabel })
  await hydrated(field)
  await field.pressSequentially('paragraph')

  const region = page.getByRole('region', { name: enJournal.BodySearch.Title })
  await expect(region).toBeVisible()
  const hrefs = await region
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  expect(hrefs.length).toBeGreaterThan(0)
  for (const href of hrefs) expect(href).toMatch(/^\/en\/journal\//)
})

test('com o termo sem correspondência, não aparece a seção do texto', async ({ page }) => {
  await page.goto('/pt/journal')
  const field = page.getByRole('searchbox', { name: ptJournal.SearchLabel })
  await hydrated(field)
  await field.pressSequentially('zzqxwv')
  await expect(page.getByRole('status')).toContainText('nenhum resultado')
  await expect(page.getByRole('region', { name: ptJournal.BodySearch.Title })).toHaveCount(0)
})
