import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import Trajectory from './Trajectory'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <Trajectory />
    </NextIntlClientProvider>,
  )

const stops = (html: string) =>
  [...html.matchAll(/<li class="(trajectory__stop[^"]*)">([\s\S]*?)<\/li>/g)].map((match) => ({
    className: match[1],
    text: visibleText(match[2].replace(/></g, '> <')),
  }))

describe('trajetória na Home', () => {
  const html = render('pt')

  it('é uma seção nomeada pelo seu h2', () => {
    expect(html).toMatch(
      /^<section class="home-section trajectory" aria-labelledby="trajectory-title">/,
    )
    expect(html).toMatch(/<h2 id="trajectory-title"[^>]*>Trajetória<\/h2>/)
  })

  it('tem quatro paradas em lista ordenada, da mais antiga à atual', () => {
    expect(html).toContain('<ol class="trajectory__list">')
    const list = stops(html)
    expect(list).toHaveLength(4)
    expect(list.map((stop) => stop.className.includes('trajectory__stop--current'))).toEqual([
      false,
      false,
      false,
      true,
    ])
    expect(list[3].text).toBe('[AAAA] · até hoje Tech lead [EMPRESA ATUAL]')
  })

  it('o ponto de cada parada é decorativo', () => {
    expect(html.match(/<span class="trajectory__dot" aria-hidden="true"><\/span>/g)).toHaveLength(4)
  })

  it('a etiqueta leva o número da página de experiência e o japonês marcado com o idioma', () => {
    expect(html).toMatch(/04 — Experiência ·(<!-- -->)? <span lang="ja">経歴<\/span>/)
  })

  it('o link leva à página de experiência do idioma', () => {
    expect(html).toMatch(/<a [^>]*href="\/pt\/experiencia"[^>]*>[\s\S]*?Ver experiência/)
    const english = render('en')
    expect(english).toMatch(/<a [^>]*href="\/en\/experiencia"[^>]*>[\s\S]*?See experience/)
    expect(visibleText(english)).toContain('Path')
  })
})

describe('estilo da trajetória', () => {
  const body = cssBody('src/home/home-trajectory.css')
  const css = readFileSync('src/home/home-trajectory.css', 'utf8')

  it('uma coluna no celular, duas a partir de 768 e quatro a partir de 1024', () => {
    expect(body('.trajectory__list')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(body('.trajectory__list', '@media (min-width: 768px)')).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    expect(body('.trajectory__list', '@media (min-width: 1024px)')).toContain(
      'grid-template-columns: repeat(4, minmax(0, 1fr))',
    )
  })

  it('a parada atual tem o ponto laranja; as outras, só o contorno', () => {
    expect(body('.trajectory__dot')).toMatch(/border:\s*var\(--bw\) solid var\(--text\)/)
    expect(body('.trajectory__stop--current .trajectory__dot')).toContain(
      'background: var(--accent)',
    )
  })

  it('só usa tokens, com espaço da escala', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})

describe('cabeçalho de seção da Home', () => {
  const body = cssBody('src/home/home-section.css')

  it('título em display, maiúsculas, e no desktop o título à esquerda e a etiqueta à direita', () => {
    const title = body('.home-head__title')
    expect(title).toContain('font-family: var(--font-display)')
    expect(title).toContain('font-size: min(var(--fs-display-l), 6rem)')
    expect(title).toContain('text-transform: uppercase')
    const wide = body('.home-head', '@media (min-width: 1024px)')
    expect(wide).toContain('flex-direction: row')
    expect(wide).toContain('justify-content: space-between')
  })

  it('o link tem 44 px de alvo e o sublinhado laranja', () => {
    expect(body('.home-head__link')).toContain('min-height: 44px')
    expect(body('.home-head__link-text')).toMatch(
      /border-bottom:\s*var\(--bw\) solid var\(--accent\)/,
    )
    expect(body('.home-head__link:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })
})
