import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import { footerLinks } from './footerLinks'

describe('dados dos links do rodapé', () => {
  it('são endereços completos e sem marcador de conteúdo pendente', () => {
    expect(footerLinks.email).toMatch(/^mailto:[^@\s]+@[^@\s]+$/)
    expect(footerLinks.linkedin).toMatch(/^https:\/\//)
    expect(footerLinks.github).toBe('https://github.com/paulocod')
    for (const value of Object.values(footerLinks)) expect(value).not.toContain('PLACEHOLDER')
  })

  it('os currículos existem em public/files', () => {
    for (const file of ['desenvolvedor.pdf', 'software-engineer.pdf']) {
      expect(readFileSync(`public/files/${file}`).length).toBeGreaterThan(0)
    }
  })

  it('as mensagens dos rótulos removidos saem dos dois idiomas', () => {
    for (const messages of [pt, en]) {
      expect(messages.Footer).not.toHaveProperty('Bilingual')
      expect(messages.Footer).not.toHaveProperty('ThemeNote')
    }
  })
})
