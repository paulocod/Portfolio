import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../ui/cssRules'

const body = cssBody('src/journal/journal.css')
const post = cssBody('src/journal/post-page.css')
const chip = cssBody('src/ui/filter-chip.css')

const TABLET = '@media (min-width: 768px)'
const DESKTOP = '@media (min-width: 1024px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'
const HOVER = '@media (hover: hover)'

describe('estilo do Journal', () => {
  it('cabeçalho pontilhado com divisória estrutural e título na escala de display', () => {
    expect(body('.journal-hero')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(body('.journal-hero__title')).toContain('font-size: var(--fs-display-l)')
    expect(body('.journal-hero__dots')).toContain('radial-gradient')
  })

  it('no celular, RSS e chips têm alvo de toque de 44 px', () => {
    expect(body('.journal-hero__channel')).toContain('min-height: 44px')
    expect(chip('.ui-chip', '@media (pointer: coarse)')).toContain('min-height: 44px')
  })

  it('o RSS fica laranja com texto on-accent no hover e no foco por teclado; a newsletter em breve não muda', () => {
    const hover = body('a.journal-hero__channel:hover', HOVER)
    expect(hover).toContain('border-color: var(--accent)')
    expect(hover).toContain('background: var(--accent)')
    expect(hover).toContain('color: var(--on-accent)')
    const focus = body('a.journal-hero__channel:focus-visible')
    expect(focus).toContain('background: var(--accent)')
    expect(focus).toContain('color: var(--on-accent)')
    expect(focus).toContain('outline: 3px solid var(--focus)')
    expect(readFileSync('src/journal/journal.css', 'utf8')).not.toMatch(/--soon[^{]*:(hover|focus)/)
  })

  it('abaixo de 768 px só a lista: sem seletor de vista e sem grade', () => {
    expect(body('.journal__view')).toContain('display: none')
    expect(body('.journal__grid-view')).toContain('display: none')
    expect(body('.journal__view', TABLET)).toContain('display: flex')
    expect(body('.journal__grid-view', TABLET)).toContain('display: flex')
    expect(body('.journal__list--compact', TABLET)).toContain('display: none')
    expect(body('.journal__grid', DESKTOP)).toContain('repeat(3, minmax(0, 1fr))')
  })

  it('a contagem sai da tela no desktop, mas não do leitor de tela', () => {
    const count = body('.journal__count', TABLET)
    expect(count).not.toContain('display: none')
    expect(count).toContain('clip-path: inset(50%)')
  })

  it('hover com cor de texto que passa contraste (accent-text), no título da linha e no voltar', () => {
    expect(body('.post-row__link:hover .post-row__title', HOVER)).toContain(
      'color: var(--accent-text)',
    )
    expect(post('.post-page__back:hover', HOVER)).toContain('color: var(--accent-text)')
  })

  it('o wireframe acende no hover do card e do destaque da grade', () => {
    expect(body('.post-card__link:hover .wireframe', HOVER)).toContain('color: var(--accent)')
    expect(body('.post-feature__link:hover .wireframe', HOVER)).toContain('color: var(--accent)')
  })

  it('sem movimento no hover com movimento reduzido ou pausado', () => {
    expect(body('.post-feature__link:hover', REDUCED)).toContain('transform: none')
    expect(body('.post-card__link', REDUCED)).toContain('transition: none')
    expect(body('html[data-motion="reduced"] .post-card__link')).toContain('transform: none')
    expect(body('html[data-motion="reduced"] .post-feature__link')).toContain('transform: none')
  })

  it('a lista tem divisória estrutural embaixo', () => {
    expect(body('.journal__list')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
  })
})

describe('texto ampliado no cabeçalho do Journal', () => {
  it('os canais quebram de linha a partir do tablet em vez de vazar', () => {
    expect(body('.journal-hero__channels', TABLET)).not.toContain('flex-wrap: nowrap')
  })
})
