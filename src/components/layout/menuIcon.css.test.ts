import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const PATH = 'src/components/layout/menu-icon.css'
const css = existsSync(PATH) ? readFileSync(PATH, 'utf8') : ''

const GATE = '@media (prefers-reduced-motion: no-preference)'
const ALLOWED = 'html:not([data-motion="reduced"])'
const LINE = '.menu-icon__line'

const blockAfter = (source: string, query: string): string => {
  const start = source.indexOf(`${query} {`)
  if (start < 0) return ''
  let depth = 0
  for (let index = source.indexOf('{', start); index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    if (source[index] === '}') depth -= 1
    if (depth === 0) return source.slice(source.indexOf('{', start) + 1, index)
  }
  return ''
}

const bodyOf = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

const gated = blockAfter(css, GATE)
const base = css.replace(gated, '')

describe('ícone do menu: hambúrguer que vira X', () => {
  it('as linhas giram em torno do centro do ícone', () => {
    const line = bodyOf(base, LINE)
    expect(line).toMatch(/transform-box:\s*view-box/)
    expect(line).toMatch(/transform-origin:\s*12px 12px/)
  })

  it.each(['.ui-icon-button[aria-expanded="true"]', '.menu-icon--close'])(
    'com %s as linhas de cima e de baixo cruzam e a do meio some',
    (state) => {
      expect(bodyOf(base, `${state} .menu-icon__line--top`)).toMatch(
        /transform:\s*rotate\(45deg\) translateY\(5px\)/,
      )
      expect(bodyOf(base, `${state} .menu-icon__line--bottom`)).toMatch(
        /transform:\s*rotate\(-45deg\) translateY\(-5px\)/,
      )
      expect(bodyOf(base, `${state} .menu-icon__line--middle`)).toMatch(/opacity:\s*0/)
    },
  )

  it('o X do botão de fechar parte do hambúrguer quando o painel aparece', () => {
    const starting = blockAfter(gated, '@starting-style')
    expect(bodyOf(starting, `${ALLOWED} .menu-icon--close .menu-icon__line--top`)).toMatch(
      /transform:\s*none/,
    )
    expect(bodyOf(starting, `${ALLOWED} .menu-icon--close .menu-icon__line--bottom`)).toMatch(
      /transform:\s*none/,
    )
    expect(bodyOf(starting, `${ALLOWED} .menu-icon--close .menu-icon__line--middle`)).toMatch(
      /opacity:\s*1/,
    )
  })

  it('a troca anima só transform e opacity, em 240 ms ease-in-out como o artboard Movimento', () => {
    const transition = bodyOf(gated, `${ALLOWED} ${LINE}`)
    expect(transition).toMatch(/transform 240ms ease-in-out/)
    expect(transition).toMatch(/opacity 240ms ease-in-out/)
    expect(
      transition.replace(/transform 240ms ease-in-out|opacity 240ms ease-in-out/g, ''),
    ).toMatch(/^\s*transition:\s*,\s*;?\s*$/)
  })

  it('com reduzir movimento do sistema ou a pausa do site a troca é instantânea', () => {
    expect(gated).not.toBe('')
    expect(base).not.toMatch(/transition/)
    expect(base).not.toMatch(/@starting-style/)
  })

  it('não usa cor literal', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
