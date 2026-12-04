import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const REPORT_URL = 'https://github.com/paulocod/Portfolio/security/advisories/new'

describe('SECURITY.md', () => {
  it('existe na raiz', () => {
    expect(existsSync('SECURITY.md')).toBe(true)
  })

  it('manda o relato para o canal privado do GitHub, sem expor e-mail', () => {
    const text = readFileSync('SECURITY.md', 'utf8')
    expect(text).toContain(REPORT_URL)
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/)
  })

  it('diz em pt e em en o que fazer e o que não fazer', () => {
    const text = readFileSync('SECURITY.md', 'utf8')
    expect(text).toMatch(/Como relatar/)
    expect(text).toMatch(/How to report/)
  })
})
