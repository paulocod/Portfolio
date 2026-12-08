import { expect, test } from 'playwright/test'
import en from '../src/messages/en/Layout.json' with { type: 'json' }
import ptPolicy from '../src/messages/pt/AiPolicy.json' with { type: 'json' }
import pt from '../src/messages/pt/Layout.json' with { type: 'json' }
import { ARTICLE_SLUG } from './journalContent'

const ROUTES = [
  { path: '/pt/sobre', last: pt.Nav.about, size: 2 },
  { path: '/pt/projetos', last: pt.Nav.projects, size: 2 },
  { path: '/pt/experiencia', last: pt.Nav.experience, size: 2 },
  { path: '/pt/contato', last: pt.Nav.contact, size: 2 },
  { path: '/pt/journal', last: pt.Nav.journal, size: 2 },
  { path: '/pt/ai-policy', last: ptPolicy.Title, size: 2 },
  { path: '/en/sobre', last: en.Nav.about, size: 2 },
]

const breadcrumbs = async (page: import('playwright/test').Page) =>
  (
    await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? '{}')))
  ).filter((data) => data['@type'] === 'BreadcrumbList')

for (const { path, last, size } of ROUTES) {
  test(`${path} tem um BreadcrumbList que termina em ${last}`, async ({ page }) => {
    await page.goto(path)
    const found = await breadcrumbs(page)
    expect(found).toHaveLength(1)
    const items = found[0].itemListElement
    expect(items).toHaveLength(size)
    expect(items.at(-1).name).toBe(last)
    expect(items.at(-1).item).toContain(path)
  })
}

test('um post tem Início, Conteúdo e o título do post', async ({ page }) => {
  await page.goto(`/pt/journal/${ARTICLE_SLUG}`)
  const found = await breadcrumbs(page)
  expect(found).toHaveLength(1)
  const items = found[0].itemListElement
  expect(items.map((item: { position: number }) => item.position)).toEqual([1, 2, 3])
  expect(items[1].name).toBe(pt.Nav.journal)
  expect(items[2].item).toContain(`/pt/journal/${ARTICLE_SLUG}`)
})

test('a Home não tem BreadcrumbList', async ({ page }) => {
  await page.goto('/pt')
  expect(await breadcrumbs(page)).toHaveLength(0)
})
