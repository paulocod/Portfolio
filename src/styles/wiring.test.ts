import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from './parseTokens'

const LAYOUT = 'src/app/[locale]/layout.tsx'
const layout = readFileSync(LAYOUT, 'utf8')
const { base } = readTokens()

const fontVariables = Object.entries(base)
  .filter(([name]) => name.startsWith('font-'))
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

  it('não pré-carrega fontes que nenhum componente usa ainda', () => {
    const declared = layout.match(/variable: '--font-(?:space-grotesk|space-mono|inter)'/g) ?? []
    const withoutPreload =
      layout.match(
        /preload: false,\s*\n\s*variable: '--font-(?:space-grotesk|space-mono|inter)'/g,
      ) ?? []
    expect(withoutPreload).toHaveLength(declared.length)
  })
})
