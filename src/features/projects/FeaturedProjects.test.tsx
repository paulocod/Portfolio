import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { cssBody } from '../../components/ui/cssRules'
import { getFeaturedProjects, getProjects, type Project } from '../../lib/content/projects'
import { en, pt } from '../../messages'
import FeaturedProjects from './FeaturedProjects'

const render = (locale: 'en' | 'pt', projects?: readonly Project[]) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <FeaturedProjects projects={projects} />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

const featured = getFeaturedProjects('pt')

describe('projetos em destaque', () => {
  const html = render('pt')
  const links = anchors(html)
  const [main, ...rest] = featured

  it('é uma seção nomeada pelo h2, com a etiqueta da página de projetos', () => {
    expect(html).toMatch(
      /^<section class="home-section featured" aria-labelledby="featured-title">/,
    )
    expect(visibleText(/<h2[\s\S]*?<\/h2>/.exec(html)?.[0] ?? '')).toBe('Projeto em destaque')
    expect(visibleText(/<p class="home-head__eyebrow">[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Projetos · 作品',
    )
    expect(html).toMatch(/<span lang="ja">作品<\/span>/)
  })

  it('o destaque é um artigo com ano, título, contexto, decisão, resultado e etiquetas do modelo', () => {
    const card = /<article class="featured__card"[\s\S]*?<\/article>/.exec(html)?.[0] ?? ''
    expect(card).toMatch(/aria-labelledby="featured-main-title"/)
    expect(card).toMatch(/<h3 id="featured-main-title" class="featured__title">/)
    const text = visibleText(card.replace(/></g, '> <'))
    expect(text).toContain(`${main.year} · Caso`)
    expect(text).toContain(main.title)
    expect(text).toContain(`Contexto ${main.highlight.context}`)
    expect(text).toContain(`Decisão ${main.highlight.decision}`)
    expect(text).toContain(`Resultado ${main.highlight.result}`)
    expect(card.match(/<span class="ui-tag">/g)).toHaveLength(main.tags.length)
  })

  it('a figura do caso traz o wireframe animado no quadrado do canto', () => {
    const card = /<article class="featured__card"[\s\S]*?<\/article>/.exec(html)?.[0] ?? ''
    expect(card).toMatch(
      /<span class="featured__wire" aria-hidden="true"><svg[^>]*class="wireframe"/,
    )
  })

  it('o botão do componente base leva ao estudo de caso', () => {
    const cta = links.find((link) => link.attributes.includes('featured__cta'))
    expect(cta?.href).toBe(`/pt/projetos/${main.slug}`)
    expect(cta?.attributes).toContain('ui-button ui-button--primary')
    expect(cta?.text).toBe('Ler estudo de caso →')
  })

  it('mais dois em lista, com ano, título, etiquetas e a seta, cada um levando ao caso', () => {
    const rows = links.filter((link) => link.attributes.includes('featured__row'))
    expect(rows.map((row) => row.href)).toEqual(
      rest.slice(0, 2).map((project) => `/pt/projetos/${project.slug}`),
    )
    expect(rows.map((row) => row.text)).toEqual(
      rest
        .slice(0, 2)
        .map((project) => `${project.year} ${project.title} ${project.tags.join(' · ')} ↗`),
    )
  })

  it('o "Ver todos" leva à lista de projetos', () => {
    const all = links.filter((link) => link.attributes.includes('home-head__link'))
    expect(all.map((link) => link.href)).toEqual(['/pt/projetos'])
    const more = links.filter((link) => link.attributes.includes('featured__more'))
    expect(more.map((link) => link.href)).toEqual(['/pt/projetos'])
    expect(more[0].text).toBe('Ver todos os projetos')
  })

  it('em inglês os textos vêm do modelo em inglês e as rotas ficam em /en', () => {
    const english = render('en')
    const [first] = getFeaturedProjects('en')
    expect(visibleText(english)).toContain('Featured project')
    expect(visibleText(english)).toContain(first.highlight.context)
    for (const link of anchors(english)) expect(link.href).toMatch(/^\/en\/projetos/)
  })
})

describe('fonte dos dados', () => {
  it('um projeto open source marcado como destaque não vira caso nem link de caso', () => {
    const open = getProjects('pt').find((project) => project.kind === 'open')
    if (!open) throw new Error('falta projeto open nos dados')
    const html = render('pt', [{ ...open, featured: true }, ...featured])
    const card = /<article class="featured__card"[\s\S]*?<\/article>/.exec(html)?.[0] ?? ''
    expect(card).toContain(featured[0].title)
    expect(html).not.toContain(`/pt/projetos/${open.slug}`)
  })

  it('sem nenhum caso em destaque a seção não monta o cartão nem a lista', () => {
    const html = render('pt', [])
    expect(html).not.toContain('featured__card')
    expect(html).not.toContain('featured__row')
    expect(html).toContain('href="/pt/projetos"')
  })

  it('as mensagens não copiam mais os itens de projeto', () => {
    for (const messages of [pt, en]) {
      expect(messages.Projects).not.toHaveProperty('Items')
      expect(messages.Home.Featured).not.toHaveProperty('Items')
    }
  })
})

describe('estilo dos projetos', () => {
  const PATH = 'src/features/projects/featured-projects.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')
  const DESKTOP = '@media (min-width: 1024px)'

  it('o destaque tem borda, fundo de superfície e sombra dura dos tokens', () => {
    const card = body('.featured__card')
    expect(card).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(card).toContain('background: var(--surface)')
    expect(card).toContain('box-shadow: var(--shadow-2)')
    expect(body('.featured__card', DESKTOP)).toContain(
      'grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr)',
    )
  })

  it('o quadrado do wireframe tem 44 px no canto de cima à direita', () => {
    const wire = body('.featured__wire')
    expect(wire).toContain('position: absolute')
    expect(wire).toContain('top: var(--space-3)')
    expect(wire).toContain('right: var(--space-3)')
    expect(wire).toContain('width: 44px')
    expect(wire).toContain('height: 44px')
  })

  it('com o ponteiro sobre o destaque ou o foco dentro dele, mesmo sem hover no aparelho, o wireframe acende em laranja e o quadrado sobe um pouco', () => {
    const HOVER = '@media (hover: hover)'
    for (const [card, media] of [
      ['.featured__card:hover', HOVER],
      [':where(.featured__card:focus-within)', null],
    ] as const) {
      const wire = body(`${card} .featured__wire`, media)
      expect(wire).toMatch(/transform:\s*translate\(-\d+px, -\d+px\)/)
      expect(wire).toContain('border-color: var(--accent)')
      expect(body(`${card} .featured__wire .wireframe`, media)).toContain('color: var(--accent)')
    }
    expect(body('.featured__card:focus-within .featured__wire', HOVER)).toBe('')
    expect(body('.featured__wire')).not.toMatch(/transform:/)
  })

  it('o hover do wireframe só anima transform e cores, e desliga o movimento em reduzir movimento e na pausa', () => {
    const transitioned = [body('.featured__wire'), body('.featured__wire .wireframe')]
      .flatMap((rule) => [...rule.matchAll(/transition:([^;]+);/g)].map((match) => match[1]))
      .join(',')
    const properties = transitioned
      .split(',')
      .map((part) => part.trim().split(/\s+/)[0])
      .filter(Boolean)
    expect(properties).toEqual(expect.arrayContaining(['transform', 'border-color', 'color']))
    for (const property of properties)
      expect(['transform', 'border-color', 'color']).toContain(property)
    for (const [selector, media] of [
      ['.featured__card:hover .featured__wire', '@media (prefers-reduced-motion: reduce)'],
      ['html[data-motion="reduced"] .featured__card:hover .featured__wire', null],
      ['html[data-motion="reduced"] .featured__card:focus-within .featured__wire', null],
    ] as const) {
      expect(body(selector, media ?? undefined)).toContain('transform: none')
    }
    expect(body('.featured__wire', '@media (prefers-reduced-motion: reduce)')).toContain(
      'transition: none',
    )
    expect(body('html[data-motion="reduced"] .featured__wire')).toContain('transition: none')
  })

  it('as linhas são finas, separadas pelo divisor, e a seta fica num círculo de 44 px', () => {
    expect(body('.featured__row')).toMatch(/border-top:\s*var\(--bw\) solid var\(--divider\)/)
    const arrow = body('.featured__arrow')
    expect(arrow).toContain('width: 44px')
    expect(arrow).toContain('border-radius: var(--radius-full)')
  })

  it('o anel de foco da linha usa o token de foco', () => {
    expect(body('.featured__row:focus-visible')).toContain('outline: 3px solid var(--focus)')
  })

  it('só usa tokens e a escala de espaço', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})
