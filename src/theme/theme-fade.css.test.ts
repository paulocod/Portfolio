import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/theme/theme-fade.css', 'utf8')
const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

const FADING = 'html[data-theme-fade="on"]:not([data-motion="reduced"])'

const media = (source: string, query: string): string => {
  const start = source.indexOf(`@media ${query}`)
  if (start === -1) return ''
  let depth = 0
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++
    if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1)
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

describe('fade de cores na troca de tema', () => {
  const allowed = media(css, '(prefers-reduced-motion: no-preference)')

  it.each([FADING, `${FADING} *`, `${FADING} *::before`, `${FADING} *::after`])(
    '%s faz o fade de 200 ms só nas cores',
    (selector) => {
      const body = bodyOf(allowed, selector)
      expect(body).toMatch(/transition-duration:\s*200ms !important/)
      expect(body).toMatch(/transition-delay:\s*0s !important/)
      const property = /transition-property:\s*([^;!]+)/.exec(body)?.[1] ?? ''
      for (const name of ['background-color', 'color', 'border-color', 'fill', 'stroke'])
        expect(property.split(',').map((part) => part.trim())).toContain(name)
      expect(property).not.toMatch(/\b(all|transform|opacity)\b/)
    },
  )

  it('fora da preferência sem restrição de movimento não há fade', () => {
    const outside = css.replace(allowed, '')
    expect(outside).not.toContain('transition')
  })

  it('só usa tokens, sem cor literal', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('o layout raiz carrega a regra', () => {
    expect(layout).toMatch(/import ['"][^'"]*theme\/theme-fade\.css['"]/)
  })
})
