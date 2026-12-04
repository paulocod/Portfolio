import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

describe('axe no CI', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))

  it('o axe-core é dependência de desenvolvimento com versão fixa', () => {
    expect(pkg.devDependencies['axe-core']).toMatch(/^\d+\.\d+\.\d+$/)
    expect(pkg.dependencies?.['axe-core']).toBeUndefined()
  })

  it.each(TAGS)('o auxiliar roda a tag %s', (tag) => {
    expect(readFileSync('e2e/axe.ts', 'utf8')).toContain(`'${tag}'`)
  })
})
