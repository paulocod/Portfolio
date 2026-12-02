import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const RESET = 'src/styles/reset.css'
const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
const reset = existsSync(RESET) ? readFileSync(RESET, 'utf8') : ''

const ruleOf = (selector: string): string =>
  [...reset.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

const cssImports = [...layout.matchAll(/^import ['"]([^'"]+\.css)['"]/gm)].map((match) => match[1])

describe('reset próprio no lugar do preflight do Tailwind', () => {
  it('o reset existe', () => {
    expect(existsSync(RESET)).toBe(true)
  })

  it('o layout carrega o reset logo antes do globals.css, depois das outras folhas globais', () => {
    expect(cssImports.at(-1)).toBe('./globals.css')
    expect(cssImports.at(-2)).toBe('../../styles/reset.css')
  })

  it('o reset vem antes de qualquer componente do layout, que trazem as folhas do site', () => {
    const resetAt = layout.indexOf("'../../styles/reset.css'")
    const firstComponent = layout.search(/^import \w+ from '@\//m)
    expect(resetAt).toBeGreaterThan(-1)
    expect(resetAt).toBeLessThan(firstComponent)
  })

  it('todo elemento usa border-box e borda sólida de largura zero', () => {
    for (const selector of ['*', '::before', '::after']) {
      const rule = ruleOf(selector)
      expect(rule).toContain('box-sizing: border-box')
      expect(rule).toContain('border-width: 0')
      expect(rule).toContain('border-style: solid')
    }
  })

  it('body, títulos e parágrafos começam sem margem', () => {
    for (const selector of ['body', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'])
      expect(ruleOf(selector), selector).toMatch(/(?:^|;|\s)margin: 0/)
  })

  it('imagem e svg são de bloco', () => {
    for (const selector of ['img', 'svg']) expect(ruleOf(selector)).toContain('display: block')
  })

  it('não sobra nenhuma função theme() do Tailwind', () => {
    expect(reset).not.toContain('theme(')
  })
})
