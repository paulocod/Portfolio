import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody, rulesOf } from '@/components/ui/cssRules'

const TABLET = '@media (min-width: 768px)'
const LAPTOP = '@media (min-width: 1024px)'
const BELOW_LAPTOP = '@media (width < 1024px)'

const COLUMNS = /(?:^|[;\s])grid(?:-template)?(?:-columns)?\s*:/

const mentions = (selectors: string[], selector: string): boolean => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`(?:^|[\\s>+~])${escaped}(?![\\w-])`)
  return selectors.some((part) => pattern.test(part))
}

const columnRules = (path: string, selector: string) =>
  rulesOf(readFileSync(path, 'utf8'))
    .filter((rule) => mentions(rule.selectors, selector))
    .filter((rule) => COLUMNS.test(rule.body))

const columnsOutside = (path: string, selector: string, allowed: string[]): string[] =>
  columnRules(path, selector)
    .map((rule) => rule.media ?? 'base')
    .filter((media) => !allowed.includes(media))

describe('navegação entre o tablet e o laptop', () => {
  const menu = cssBody('src/components/layout/mobile-menu.css')

  it('o menu cheio aparece a partir de 1024 px e o botão de menu fica abaixo disso', () => {
    expect(menu('.site-header .site-nav', BELOW_LAPTOP)).toContain('display: none')
    expect(menu('.mobile-menu', LAPTOP)).toContain('display: none')
  })
})

describe('grades que descem de colunas', () => {
  it('o Journal em grade vai de 3 colunas no laptop para 2 no tablet, e no celular só há lista', () => {
    const journal = cssBody('src/features/journal/journal.css')
    expect(journal('.journal__grid')).toContain('repeat(2, minmax(0, 1fr))')
    expect(journal('.journal__grid', LAPTOP)).toContain('repeat(3, minmax(0, 1fr))')
    expect(journal('.journal__grid-view')).toContain('display: none')
    expect(journal('.journal__grid-view', TABLET)).toContain('display: flex')
    expect(journal('.journal__view')).toContain('display: none')
  })

  it('Projetos em grade tem 2 colunas a partir do tablet, e no celular só há lista, sem botão de vista', () => {
    const projects = cssBody('src/features/projects/projects.css')
    expect(projects('.projects__grid', TABLET)).toContain('repeat(2, minmax(0, 1fr))')
    expect(projects('.projects__grid-view')).toContain('display: none')
    expect(projects('.projects__view')).toContain('display: none')
    expect(projects('.projects__view', TABLET)).toContain('display: flex')
  })

  it('o rodapé tem 4 colunas só a partir de 1024 px e 2 abaixo disso', () => {
    const footer = cssBody('src/components/layout/layout.css')
    expect(footer('.site-footer__main')).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr));',
    )
    expect(footer('.site-footer__main', LAPTOP)).toContain(
      'grid-template-columns: minmax(0, 1.2fr) repeat(3, minmax(0, 1fr));',
    )
  })
})

describe('páginas em coluna única abaixo de 1024 px', () => {
  it.each([
    ['src/features/about/about.css', '.about-hero__inner', [LAPTOP]],
    ['src/features/about/about.css', '.about-body', ['@media (min-width: 1366px)']],
    ['src/features/experience/experience.css', '.experience-role__body--with-image', [LAPTOP]],
    ['src/features/case/case.css', '.case__layout', [LAPTOP]],
    ['src/features/journal/post-page.css', '.post-page__layout', [LAPTOP]],
  ])('%s: %s só divide em colunas a partir do laptop', (path, selector, allowed) => {
    expect(columnsOutside(path, selector, allowed)).toEqual([])
    expect(columnRules(path, selector).length).toBeGreaterThan(0)
  })
})
