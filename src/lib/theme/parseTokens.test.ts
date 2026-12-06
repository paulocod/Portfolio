import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseBlocks, readTokens, tokensFromCss } from './parseTokens'

describe('parseBlocks', () => {
  it('lê as declarações de cada bloco', () => {
    const [block] = parseBlocks(':root { --a: 1px; --b: #fff; }')
    expect(block.selector).toBe(':root')
    expect(block.tokens).toEqual({ a: '1px', b: '#fff' })
  })

  it('lê a última declaração mesmo sem ponto e vírgula', () => {
    const [block] = parseBlocks(':root { --a: 1px; --space-11: 200px }')
    expect(block.tokens).toEqual({ a: '1px', 'space-11': '200px' })
  })

  it('normaliza o espaço do seletor', () => {
    const [block] = parseBlocks(':root,\n:root[data-theme="dark"] {\n  --a: 1px;\n}')
    expect(block.selector).toBe(':root, :root[data-theme="dark"]')
  })

  it('separa blocos diferentes', () => {
    const blocks = parseBlocks(':root { --a: 1px; } :root[data-theme="light"] { --b: 2px; }')
    expect(blocks.map((block) => block.selector)).toEqual([':root', ':root[data-theme="light"]'])
  })
})

describe('tokensFromCss', () => {
  const read = tokensFromCss

  it('junta o :root e o @theme static na base', () => {
    const { base } = read('@theme static { --*: initial; --spacing-3: 16px; } :root { --bw: 2px; }')
    expect(base).toEqual({ 'spacing-3': '16px', bw: '2px' })
  })

  it('não leva o @theme inline para a base', () => {
    const { base } = read('@theme inline { --color-bg: var(--bg); } :root { --bw: 2px; }')
    expect(base).toEqual({ bw: '2px' })
  })

  it('separa os temas escuro e claro', () => {
    const { dark, light } = read(
      ':root[data-theme="dark"] { --bg: #000; } :root[data-theme="light"] { --bg: #fff; }',
    )
    expect(dark).toEqual({ bg: '#000' })
    expect(light).toEqual({ bg: '#fff' })
  })
})

describe('readTokens', () => {
  it('lê o tokens.css do projeto, igual ao que tokensFromCss tira do mesmo texto', () => {
    expect(readTokens()).toEqual(tokensFromCss(readFileSync('src/styles/tokens.css', 'utf8')))
  })

  it('traz tokens de base, do escuro e do claro', () => {
    const { base, dark, light } = readTokens()
    expect(Object.keys(base).length).toBeGreaterThan(0)
    expect(Object.keys(dark).length).toBeGreaterThan(0)
    expect(Object.keys(light).length).toBeGreaterThan(0)
  })
})
