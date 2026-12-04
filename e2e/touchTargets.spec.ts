import { expect, test } from 'playwright/test'

const MIN = 44

const ROUTES = [
  '/pt',
  '/pt/sobre',
  '/pt/experiencia',
  '/pt/projetos',
  '/pt/projetos?vista=lista',
  '/pt/contato',
  '/pt/journal',
  '/pt/journal/observabilidade-na-pratica',
]

const KNOWN = ['a.site-footer__link', 'input.ui-search__input']

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

for (const route of ROUTES) {
  test(`${route} tem alvos de toque de ${MIN}px, fora os conhecidos`, async ({ page }) => {
    await page.goto(route)
    const small = await page.evaluate((min) => {
      const found: string[] = []
      const selector = 'a[href], button, input:not([type=hidden]), select, textarea, summary'
      for (const element of document.querySelectorAll(selector)) {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        if (style.visibility === 'hidden' || style.display === 'none') continue
        if (rect.width <= 1 && rect.height <= 1) continue
        if (element.closest('p, figcaption, dd, blockquote')) continue
        if (rect.width >= min && rect.height >= min) continue
        const name = (element.textContent ?? '').trim().slice(0, 30)
        found.push(
          `${element.tagName.toLowerCase()}.${String(element.className).split(' ')[0]} "${name}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
        )
      }
      return found
    }, MIN)
    const unknown = small.filter((item) => !KNOWN.some((known) => item.startsWith(known)))
    expect(unknown).toEqual([])
  })
}
