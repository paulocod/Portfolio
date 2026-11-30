import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/home/hero.css', 'utf8')

const bodyOf = (selector: string, media?: string): string => {
  const found: string[] = []
  const source = media ? (css.split(media)[1] ?? '') : css.split('@media')[0]
  for (const match of source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    for (const part of match[1].split(',')) {
      if (part.replace(/\s+/g, ' ').trim() === selector) found.push(match[2])
    }
  }
  return found.join('\n')
}

describe('hero', () => {
  it('o título usa a fonte de exibição e o tamanho display dos tokens', () => {
    const body = bodyOf('.hero__title')
    expect(body).toContain('font-family: var(--font-display)')
    expect(body).toContain('font-size: var(--fs-display-xl)')
    expect(body).toContain('line-height: var(--lh-display-xl)')
    expect(body).toContain('letter-spacing: var(--ls-display-xl)')
  })

  it('o sobrenome é só contorno, na cor do texto', () => {
    const body = bodyOf('.hero__title-outline')
    expect(body).toMatch(/-webkit-text-stroke:\s*\d+px var\(--text\)/)
    expect(body).toContain('color: transparent')
  })

  it('o nome e o sobrenome ficam cada um na sua linha', () => {
    expect(bodyOf('.hero__title span')).toContain('display: block')
  })

  it('a linha de apoio usa a fonte mono e o texto secundário', () => {
    const body = bodyOf('.hero__lead')
    expect(body).toContain('font-family: var(--font-mono)')
    expect(body).toContain('color: var(--text-2)')
  })

  it('no celular o texto e a cena ficam empilhados, com o texto primeiro', () => {
    expect(bodyOf('.hero')).toContain('align-items: center')
    expect(bodyOf('.hero__text')).toContain('grid-column: 1 / -1')
    expect(bodyOf('.hero__scene')).toContain('grid-column: 1 / -1')
  })

  it('a partir de 1024 px o texto fica com 5 colunas e a cena com 7, lado a lado', () => {
    expect(bodyOf('.hero__text', '@media (min-width: 1024px)')).toContain('grid-column: span 5')
    expect(bodyOf('.hero__scene', '@media (min-width: 1024px)')).toContain('grid-column: span 7')
  })

  it('só consulta os breakpoints dos tokens', () => {
    const used = [...css.matchAll(/\(min-width:\s*(\d+)px\)/g)].map((match) => Number(match[1]))
    for (const width of used) expect([768, 1024, 1440]).toContain(width)
  })

  it('espaçamento por tokens e sem cor, fonte nem !important soltos', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
    expect(css).not.toContain('!important')
    expect(css).not.toMatch(/font-family:(?!\s*var\()/)
    expect(css).toMatch(/var\(--space-\d+\)/)
  })
})
