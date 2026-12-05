import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MenuIcon } from './MenuIcon'

const lines = (html: string) =>
  [...html.matchAll(/<path\b([^>]*)\/?>/g)].map(([, attributes]) => ({
    className: /class="([^"]*)"/.exec(attributes)?.[1] ?? '',
    d: /d="([^"]*)"/.exec(attributes)?.[1] ?? '',
  }))

describe('ícone do menu', () => {
  const html = renderToString(<MenuIcon />)

  it('é decoração: escondido do leitor de tela e fora do foco', () => {
    expect(html).toMatch(/^<svg\b[^>]*aria-hidden="true"/)
    expect(html).toMatch(/^<svg\b[^>]*focusable="false"/)
  })

  it('nasce como hambúrguer de três linhas desenhadas, sem depender de JavaScript', () => {
    expect(lines(html)).toEqual([
      { className: 'menu-icon__line menu-icon__line--top', d: 'M4 7h16' },
      { className: 'menu-icon__line menu-icon__line--middle', d: 'M4 12h16' },
      { className: 'menu-icon__line menu-icon__line--bottom', d: 'M4 17h16' },
    ])
    expect(html).toMatch(/^<svg\b[^>]*class="menu-icon"/)
  })

  it('a variante de fechar usa as mesmas linhas, marcada para virar X pelo CSS', () => {
    const close = renderToString(<MenuIcon variant="close" />)
    expect(close).toMatch(/^<svg\b[^>]*class="menu-icon menu-icon--close"/)
    expect(lines(close).map((line) => line.d)).toEqual(['M4 7h16', 'M4 12h16', 'M4 17h16'])
  })

  it('carrega a própria folha', () => {
    expect(readFileSync('src/components/layout/MenuIcon.tsx', 'utf8')).toMatch(
      /import ['"]\.\/menu-icon\.css['"]/,
    )
  })
})
