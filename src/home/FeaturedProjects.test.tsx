import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { projects } from '../projects/projects'
import { cssBody } from '../ui/cssRules'
import FeaturedProjects from './FeaturedProjects'
import { FEATURED_SLUGS } from './featured'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <FeaturedProjects />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

describe('projetos em destaque', () => {
  const html = render('pt')
  const links = anchors(html)

  it('é uma seção nomeada pelo h2, com a etiqueta da página de projetos', () => {
    expect(html).toMatch(
      /^<section class="home-section featured" aria-labelledby="featured-title">/,
    )
    expect(visibleText(/<h2[\s\S]*?<\/h2>/.exec(html)?.[0] ?? '')).toBe('Projetos em destaque')
    expect(html).toContain('<p class="home-head__eyebrow">03 — Projetos</p>')
  })

  it('um projeto em destaque, com resumo e etiquetas, que leva ao caso', () => {
    const card = links.filter((link) => link.attributes.includes('featured__card'))
    expect(card).toHaveLength(1)
    expect(card[0].href).toBe('/pt/projetos/plataforma-de-servicos')
    expect(card[0].text).toContain('Plataforma de serviços')
    expect(html.match(/<span class="ui-tag">/g)).toHaveLength(
      pt.Projects.Items['plataforma-de-servicos'].tags.length,
    )
    expect(card[0].text).toContain(pt.Projects.Items['plataforma-de-servicos'].text)
  })

  it('mais dois em lista, cada um levando ao próprio caso', () => {
    const rows = links.filter((link) => link.attributes.includes('featured__row'))
    expect(rows.map((row) => row.href)).toEqual([
      '/pt/projetos/rede-de-maquinas',
      '/pt/projetos/pagamentos-e-cobranca',
    ])
    expect(rows.map((row) => row.text)).toEqual(
      (['rede-de-maquinas', 'pagamentos-e-cobranca'] as const).map(
        (slug) =>
          `${pt.Projects.Code} ${pt.Projects.Items[slug].title} ${pt.Projects.Items[slug].tags.join(' · ')}`,
      ),
    )
  })

  it('o "Ver todos" leva à lista de projetos e as setas são decorativas', () => {
    const all = links.filter((link) => link.attributes.includes('home-head__link'))
    expect(all.map((link) => link.href)).toEqual(['/pt/projetos'])
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)?.length).toBe(3)
  })

  it('em inglês as rotas ficam em /en', () => {
    const english = render('en')
    expect(visibleText(english)).toContain('Featured projects')
    for (const link of anchors(english)) expect(link.href).toMatch(/^\/en\/projetos/)
  })
})

describe('fonte dos dados', () => {
  it('cada projeto da Home é um caso que existe em projects', () => {
    for (const slug of FEATURED_SLUGS)
      expect(projects.find((entry) => entry.slug === slug)?.kind, slug).toBe('case')
  })

  it('a Home guarda só os rótulos da seção, sem copiar nome, resumo nem etiquetas', () => {
    for (const messages of [pt, en]) {
      expect(messages.Home.Featured).not.toHaveProperty('Items')
      expect(messages.Home.Featured).not.toHaveProperty('Summary')
    }
  })
})

describe('estilo dos projetos', () => {
  const PATH = 'src/home/home-featured.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')

  it('no hover e no foco a linha vira laranja com texto on-accent', () => {
    const hover = body('.featured__row:hover', '@media (hover: hover)')
    expect(hover).toContain('background: var(--accent)')
    expect(hover).toContain('color: var(--on-accent)')
    expect(body('.featured__row:focus-visible')).toContain('background: var(--accent)')
  })

  it('no hover e no foco o laranja vaza até as bordas da tela, sem passar da altura da linha', () => {
    for (const rule of [
      body('.featured__row:hover', '@media (hover: hover)'),
      body('.featured__row:focus-visible'),
    ]) {
      expect(rule).toContain('box-shadow: 0 0 0 100vmax var(--accent)')
      expect(rule).toContain('clip-path: inset(0 -100vmax)')
    }
  })

  it('o destaque tem borda e sombra dos tokens', () => {
    const card = body('.featured__card')
    expect(card).toMatch(/border:\s*var\(--bw\) solid var\(--text\)/)
    expect(card).toContain('box-shadow: var(--shadow-2)')
  })

  it('para transições com reduzir movimento e só usa tokens e a escala de espaço', () => {
    expect(body('.featured__row', '@media (prefers-reduced-motion: reduce)')).toContain(
      'transition: none',
    )
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})
