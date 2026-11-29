import { describe, expect, it } from 'vitest'
import { parseBlocks } from './parseTokens'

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
