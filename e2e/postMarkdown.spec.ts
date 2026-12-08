import { expect, test } from 'playwright/test'

const ARTICLE = '10-conceitos-modernos-em-javascript'

for (const locale of ['pt', 'en']) {
  test(`/${locale}/journal/<slug>.md devolve o post em markdown`, async ({ request }) => {
    const response = await request.get(`/${locale}/journal/${ARTICLE}.md`)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/markdown')
    const text = await response.text()
    expect(text.startsWith('# ')).toBe(true)
    expect(text).toMatch(
      /!\[[^\]]+\]\(https?:\/\/[^)]+\/imgs\/journal\/10-conceitos-modernos-javascript\.jpeg\)/,
    )
    expect(text).not.toContain('<Figure')
  })
}

test('slug inexistente e o caminho interno dão 404', async ({ request }) => {
  expect((await request.get('/pt/journal/nao-existe.md')).status()).toBe(404)
  expect((await request.get(`/pt/journal/${ARTICLE}/markdown`)).status()).toBe(404)
})

test('a página do post anuncia a versão em markdown', async ({ page, request }) => {
  await page.goto(`/pt/journal/${ARTICLE}`)
  const href = await page
    .locator('link[rel="alternate"][type="text/markdown"]')
    .getAttribute('href')
  expect(href).toMatch(new RegExp(`/pt/journal/${ARTICLE}\\.md$`))
  const path = new URL(href ?? '').pathname
  expect((await request.get(path)).status()).toBe(200)
})
