import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/motion/motion-off.css', 'utf8')
const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
const reveal = readFileSync('src/reveal/reveal.css', 'utf8')

const bodyIn = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

const ATTR = 'html[data-motion="reduced"]'

describe('regra global do botão de parar as animações', () => {
  it.each([`${ATTR} *`, `${ATTR} *::before`, `${ATTR} *::after`])(
    '%s zera animações e transições, sem apagar o estado final',
    (selector) => {
      const body = bodyIn(css, selector)
      expect(body).toContain('animation-duration: 0.01ms !important')
      expect(body).toContain('animation-iteration-count: 1 !important')
      expect(body).toContain('animation-delay: 0s !important')
      expect(body).toContain('transition-duration: 0.01ms !important')
      expect(body).toContain('transition-delay: 0s !important')
      expect(body).toContain('scroll-behavior: auto !important')
    },
  )

  it('não usa animation: none, que deixaria escondido o que entra por animação', () => {
    expect(css).not.toMatch(/animation:\s*none/)
  })

  it('o layout raiz importa a regra e escreve o atributo antes da pintura', () => {
    expect(layout).toMatch(/import ['"][^'"]*motion\/motion-off\.css['"]/)
    expect(layout).toContain("from '@/motion/motion'")
    expect(layout).toContain('motionBootScript')
  })
})

describe('revelações de título com o botão ligado', () => {
  it('a classe js e o atributo ficam no mesmo elemento, o html, e não em ancestral e descendente', () => {
    expect(reveal).not.toContain(`${ATTR} .js `)
    expect(readFileSync('src/reveal/boot.ts', 'utf8')).toContain(
      "documentElement.classList.add('js')",
    )
  })

  it('o título pendente fica visível e sem deslocamento, como com a preferência do sistema', () => {
    expect(bodyIn(reveal, `${ATTR}.js .reveal-title[data-state="pending"]`)).toContain(
      'visibility: visible',
    )
    expect(bodyIn(reveal, `${ATTR} .reveal-title[data-state] .reveal-title__line`)).toContain(
      'transform: none',
    )
    const head = bodyIn(reveal, `${ATTR}.js .section-head[data-state] .section-head__line`)
    expect(head).toContain('transform: none')
    expect(head).toContain('clip-path: none')
  })
})
