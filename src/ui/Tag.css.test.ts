import { describe, expect, it } from 'vitest'
import { cssBody } from './cssRules'

const body = cssBody('src/ui/tag.css')

describe('estilo da tag', () => {
  it('tem linha decorativa, fundo elevado, texto do tema e fonte de legenda em negrito', () => {
    const base = body('.ui-tag')
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(base).toContain('background: var(--elevated)')
    expect(base).toContain('color: var(--text)')
    expect(base).toContain('font-family: var(--font-mono)')
    expect(base).toContain('font-size: var(--fs-caption)')
    expect(base).toContain('font-weight: 700')
    expect(base).toContain('padding: var(--space-1) var(--space-2)')
  })

  it('a variante de contorno não tem fundo e fica mais baixa', () => {
    const outline = body('.ui-tag--outline')
    expect(outline).toContain('background: transparent')
    expect(outline).toContain('padding: 0 var(--space-2)')
  })

  it('não muda no hover nem tem cursor de clique, porque não é controle', () => {
    expect(body('.ui-tag:hover', '@media (hover: hover)')).toBe('')
    expect(body('.ui-tag')).not.toContain('cursor')
  })
})
