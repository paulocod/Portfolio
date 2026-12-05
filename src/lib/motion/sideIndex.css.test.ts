import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const PATH = 'src/lib/motion/side-index.css'
const css = existsSync(PATH) ? readFileSync(PATH, 'utf8') : ''

const ALLOWED = 'html:not([data-motion="reduced"])'
const LINKS = ['.case-nav__link', '.post-toc__link', '.about-nav__link']

const gated = (): string => {
  const start = css.indexOf('@media (prefers-reduced-motion: no-preference)')
  if (start === -1) return ''
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1)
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

describe('índice lateral que acompanha a rolagem', () => {
  it.each(LINKS)('%s troca o destaque em 200 ms ease-out', (link) => {
    const body = bodyOf(gated(), `${ALLOWED} ${link}`)
    expect(body).toMatch(/color 200ms ease-out/)
    expect(body).toMatch(/border-left-color 200ms ease-out/)
  })

  it('fora do bloco permitido não há transição: destaque direto com reduzir movimento ou pausa', () => {
    expect(css.replace(gated(), '')).not.toMatch(/transition/)
  })

  it.each([
    'src/features/case/CaseNav.tsx',
    'src/features/journal/PostToc.tsx',
    'src/features/about/AboutNav.tsx',
  ])('%s carrega a folha', (path) => {
    expect(readFileSync(path, 'utf8')).toMatch(/import ['"][^'"]*side-index\.css['"]/)
  })
})
