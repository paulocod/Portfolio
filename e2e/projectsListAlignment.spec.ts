import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'
import { themeToggle } from './ui'

test.use({ viewport: { width: 1280, height: 900 } })

test('na lista, ano, título, tags e botões ficam alinhados em colunas entre as linhas', async ({
  page,
}) => {
  await page.goto('/pt/projetos?vista=lista')
  await hydrated(themeToggle(page))
  const rows = page.locator('[data-projects-list="list"] > li')
  expect(await rows.count()).toBeGreaterThan(2)

  const columns = async (selector: string) =>
    rows.evaluateAll(
      (items, css) =>
        items.map((item) => Math.round(item.querySelector(css)?.getBoundingClientRect().x ?? -1)),
      selector,
    )

  for (const selector of ['h2', '[data-project-tags]', '[data-project-links]']) {
    const xs = await columns(selector)
    expect(new Set(xs).size, `${selector}: ${xs.join(',')}`).toBe(1)
  }
})
