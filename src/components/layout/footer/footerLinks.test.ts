import { describe, expect, it } from 'vitest'
import { footerLinks } from './footerLinks'

describe('dados dos links do rodapé', () => {
  it('são endereços completos e sem marcador de conteúdo pendente', () => {
    expect(footerLinks.email).toMatch(/^mailto:[^@\s]+@[^@\s]+$/)
    expect(footerLinks.linkedin).toMatch(/^https:\/\//)
    expect(footerLinks.github).toMatch(/^https:\/\/github\.com\//)
    for (const value of Object.values(footerLinks)) expect(value).not.toContain('PLACEHOLDER')
  })
})
