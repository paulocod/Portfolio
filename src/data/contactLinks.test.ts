import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contactLinks } from './contactLinks'

describe('contactLinks', () => {
  it('são endereços completos', () => {
    expect(contactLinks.email).toMatch(/^mailto:[^@\s]+@[^@\s]+$/)
    for (const key of ['linkedin', 'medium', 'devto', 'tabnews'] as const) {
      expect(contactLinks[key]).toMatch(/^https:\/\//)
    }
  })

  it('o módulo não importa biblioteca de ícones, para servir a componentes de servidor', () => {
    const source = readFileSync('src/data/contactLinks.ts', 'utf8')
    expect(source).not.toMatch(/^import /m)
  })
})

describe('quem usa os endereços', () => {
  it('os botões de contato leem os endereços do módulo, sem repeti-los', () => {
    const buttons = readFileSync('src/data/contactButtons.ts', 'utf8')
    expect(buttons).toContain("from './contactLinks'")
    expect(buttons).not.toMatch(/https?:\/\/|mailto:/)
  })

  it('o componente do rodapé não importa os botões nem a biblioteca de ícones', () => {
    const footer = readFileSync('src/layout/SiteFooter.tsx', 'utf8')
    expect(footer).not.toContain('contactButtons')
    expect(footer).not.toContain('phosphor')
  })

  it('o rodapé lê do módulo e não puxa os ícones', () => {
    const footer = readFileSync('src/layout/footerLinks.ts', 'utf8')
    expect(footer).toContain("from '../data/contactLinks'")
    expect(footer).not.toContain('contactButtons')
    expect(footer).not.toContain('phosphor')
  })
})
