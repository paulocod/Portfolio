import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseBlocks } from './parseTokens'

const css = readFileSync('src/styles/tokens.css', 'utf8')

const bodyOf = (selector: string): string =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) => raw.replace(/\s+/g, ' ').trim() === selector)
    .map(([, , body]) => body)
    .join('\n')

describe('esquema de cor dos controles nativos', () => {
  it('o tema escuro, que também é o padrão, declara color-scheme dark', () => {
    expect(bodyOf(':root, :root[data-theme="dark"]')).toMatch(/(?:^|[;\s])color-scheme:\s*dark;/)
  })

  it('o tema claro declara color-scheme light', () => {
    expect(bodyOf(':root[data-theme="light"]')).toMatch(/(?:^|[;\s])color-scheme:\s*light;/)
  })

  it('color-scheme não vira token de cor', () => {
    for (const block of parseBlocks(css)) expect(block.tokens).not.toHaveProperty('color-scheme')
  })
})
