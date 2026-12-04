import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/components/layout/error-screen.css', 'utf8')

const bodyOf = (selector: string): string =>
  [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) => match[1].split(',').some((part) => part.trim() === selector))
    .map((match) => match[2])
    .join('\n')

describe('error-screen.css', () => {
  it('o link de volta tem alvo de toque de 44 px e foco visível', () => {
    expect(bodyOf('.error-screen__home')).toContain('min-height: 44px')
    expect(bodyOf('.error-screen__home:focus-visible')).toContain('outline: 3px solid var(--focus)')
  })

  it('fonte e tracking vêm dos tokens, sem tamanho solto', () => {
    expect(css).not.toMatch(/font-size:\s*[\d.]+(rem|px|em)/)
    expect(css).not.toMatch(/letter-spacing:\s*-?[\d.]+em/)
  })

  it('não anima nada e não usa a fonte da 404', () => {
    expect(css).not.toMatch(/transition|animation|@keyframes/)
    expect(css).not.toContain('glitch')
  })
})
