import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { redirects } from '../../redirects.config.mjs'

type Rule = { source: string; destination: string; permanent: boolean }

const rules = (await redirects()) as Rule[]

const target = (pathname: string): string | null => {
  for (const rule of rules) {
    const pattern = new RegExp(
      `^${rule.source.replace('/:locale(pt|en)', '/(pt|en)').replace('/:path*', '(?:/.*)?')}/?$`,
    )
    const match = pattern.exec(pathname)
    if (match) return rule.destination.replace(':locale', match[1])
  }
  return null
}

describe('redirecionamentos do Lab e da Escrita', () => {
  it.each([
    ['/pt/lab', '/pt/journal'],
    ['/en/lab', '/en/journal'],
    ['/pt/lab/qualquer', '/pt/journal'],
    ['/pt/escrita', '/pt/journal'],
    ['/en/escrita/x', '/en/journal'],
  ])('%s vai para %s', (from, to) => {
    expect(target(from)).toBe(to)
  })

  it('todos são permanentes (308)', () => {
    expect(rules.length).toBeGreaterThan(0)
    for (const rule of rules) expect(rule.permanent).toBe(true)
  })

  it('não pega outras rotas', () => {
    expect(target('/pt/journal')).toBeNull()
    expect(target('/pt/laboratorio')).toBeNull()
  })

  it('o next.config usa as regras e a rota do Lab saiu', () => {
    expect(readFileSync('next.config.mjs', 'utf8')).toContain('redirects,')
    expect(existsSync('src/app/[locale]/lab')).toBe(false)
    expect(existsSync('src/lab')).toBe(false)
  })
})
