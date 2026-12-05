import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/lib/motion/motion-off.css', 'utf8')
const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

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
    expect(layout).toContain("from '@/lib/motion/motion'")
    expect(layout).toContain('motionBootScript')
  })
})

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? cssFiles(`${dir}/${entry.name}`)
      : entry.name.endsWith('.css')
        ? [`${dir}/${entry.name}`]
        : [],
  )

describe('revelações com o botão ligado', () => {
  it.each(cssFiles('src'))(
    '%s: a classe js e o atributo ficam no mesmo elemento, o html, e não em ancestral e descendente',
    (path) => {
      expect(readFileSync(path, 'utf8')).not.toContain(`${ATTR} .js `)
    },
  )

  it('o script de boot escreve a classe js no html', () => {
    expect(readFileSync('src/lib/reveal/boot.ts', 'utf8')).toContain(
      "documentElement.classList.add('js')",
    )
  })
})
