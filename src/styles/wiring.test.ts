import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from './parseTokens'

const LAYOUT = 'src/app/[locale]/layout.tsx'
const layout = readFileSync(LAYOUT, 'utf8')
const glitch = readFileSync('src/notfound/rubik.ts', 'utf8')
const notfoundCss = readFileSync('src/notfound/notfound.css', 'utf8')
const { base } = readTokens()

const fontVariables = Object.entries(base)
  .filter(([name]) => name.startsWith('font-') && name !== 'font-glitch')
  .map(([, value]) => /var\((--font-[\w-]+)\)/.exec(value)?.[1])
  .filter((name): name is string => Boolean(name))

describe('layout carrega os tokens', () => {
  it('importa o tokens.css', () => {
    expect(layout).toMatch(/import ['"][^'"]*styles\/tokens\.css['"]/)
  })

  it('há três famílias de fonte nos tokens', () => {
    expect(fontVariables).toHaveLength(3)
  })

  it.each(fontVariables)('declara %s por next/font', (variable) => {
    expect(layout).toContain(`variable: '${variable}'`)
  })

  it('aplica as três variáveis de fonte no elemento html', () => {
    const opening = layout.slice(layout.indexOf('<html'), layout.indexOf('<body'))
    expect(opening.match(/\.variable/g)).toHaveLength(fontVariables.length)
  })

  it('as três fontes do design são declaradas com a variável de cada uma', () => {
    const declared = layout.match(/variable: '--font-(?:space-grotesk|space-mono|inter)'/g) ?? []
    expect(declared).toHaveLength(3)
  })

  it('a Rubik Glitch é declarada só na rota da 404, com a variável que o --font-glitch lê', () => {
    expect(glitch).toContain("variable: '--font-rubik-glitch'")
    expect(layout).not.toContain('--font-rubik-glitch')
    expect(notfoundCss).toMatch(/\.notfound\s*\{[^}]*--font-glitch:\s*var\(--font-rubik-glitch\), /)
  })

  it('no :root o --font-glitch é só o fallback, porque a variável da Rubik só existe na rota da 404', () => {
    expect(base['font-glitch']).toBe('system-ui, sans-serif')
  })
})
