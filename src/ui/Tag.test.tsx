import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody } from './cssRules'
import Tag from './Tag'

const body = cssBody('src/ui/tag.css')

describe('Tag renderizada no servidor', () => {
  it('é texto estático, sem papel de controle, com o texto das props', () => {
    const html = renderToString(<Tag>TypeScript</Tag>)
    expect(html).toBe('<span class="ui-tag">TypeScript</span>')
  })
})

describe('estilo da tag', () => {
  it('tem linha decorativa, texto secundário e fonte de legenda', () => {
    const base = body('.ui-tag')
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(base).toContain('color: var(--text-2)')
    expect(base).toContain('font-family: var(--font-mono)')
    expect(base).toContain('font-size: var(--fs-caption)')
    expect(base).toContain('padding: var(--space-1) var(--space-2)')
  })

  it('não muda no hover nem tem cursor de clique, porque não é controle', () => {
    expect(body('.ui-tag:hover', '@media (hover: hover)')).toBe('')
    expect(body('.ui-tag')).not.toContain('cursor')
  })
})
