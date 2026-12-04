import { existsSync, readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { en, pt } from '../../messages'
import Hero from './Hero'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <Hero />
    </NextIntlClientProvider>,
  )

const textOf = (html: string, pattern: RegExp) => visibleText(pattern.exec(html)?.[0] ?? '')

describe('hero no HTML do servidor', () => {
  const html = render('pt')

  it('tem um h1 só, com o nome inteiro', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(textOf(html, /<h1[\s\S]*?<\/h1>/)).toBe('Paulo Campos')
  })

  it('a seção é nomeada pelo h1 e não usa o container: ocupa a largura toda', () => {
    expect(html).toMatch(/<section[^>]*class="hero"[^>]*aria-labelledby="hero-title"/)
    expect(html).toContain('id="hero-title"')
  })

  it('o hero é estático: a seção abre o HTML e a faixa de palavras vem logo depois, sem trilho de scroll', () => {
    expect(html).toMatch(/^<section class="hero"/)
    expect(html).toMatch(/<\/section><div class="home-marquee" aria-hidden="true">/)
    expect(html).not.toContain('hero-story')
  })

  it('o conteúdo fica num container, que segue a margem e a grade do layout', () => {
    expect(html).toContain('class="hero__inner page-container"')
  })

  it('a etiqueta traz o nome da seção, sem número, e o japonês marcado com o idioma', () => {
    const eyebrow = textOf(html, /<p class="hero__eyebrow"[\s\S]*?<\/p>/)
    expect(eyebrow).toBe('Home · 表紙')
    expect(html).toMatch(/<span lang="ja">表紙<\/span>/)
  })

  it('a linha de apoio e o parágrafo vêm traduzidos em cada idioma', () => {
    expect(textOf(html, /<p class="hero__lead"[\s\S]*?<\/p>/)).toBe(
      'Engenheiro de software backend e tech lead.',
    )
    expect(textOf(html, /<p class="hero__body"[\s\S]*?<\/p>/)).toBe(
      'Construo serviços, nuvem e dispositivos que continuam de pé quando o tráfego dobra, e explico as decisões com calma.',
    )
    const english = render('en')
    expect(textOf(english, /<p class="hero__lead"[\s\S]*?<\/p>/)).toBe(
      'Backend software engineer and tech lead.',
    )
    expect(textOf(english, /<p class="hero__body"[\s\S]*?<\/p>/)).toContain('I build services')
  })

  it('a cena vem com SVG de fallback nomeado no idioma da página', () => {
    expect(html).toContain('class="iso-stage"')
    expect(html).toMatch(/<svg[^>]*role="img"[^>]*aria-label="Cena isométrica/)
    expect(render('en')).toMatch(/<svg[^>]*role="img"[^>]*aria-label="Isometric scene/)
  })

  it('não monta o canvas no servidor', () => {
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('iso-stage__canvas')
  })
})

describe('botão e selo', () => {
  const html = render('pt')
  const links = [...html.matchAll(/<a [^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0])

  it('são dois links: o botão principal do componente base vai aos projetos do idioma', () => {
    expect(links).toHaveLength(2)
    expect(links[0]).toContain('href="/pt/projetos"')
    expect(links[0]).toMatch(/class="ui-button ui-button--primary hero__cta"/)
    expect(visibleText(links[0])).toBe('Ver projetos →')
  })

  it('ao lado do botão, o link sublinhado leva ao contato do idioma', () => {
    expect(links[1]).toMatch(/^<a class="hero__talk" href="\/pt\/contato"/)
    expect(links[1]).toMatch(/<span class="hero__talk-text">ou fale comigo<\/span>/)
    expect(render('en')).toMatch(
      /<a class="hero__talk" href="\/en\/contato"[^>]*><span class="hero__talk-text">or talk to me<\/span>/,
    )
  })

  it('em inglês o link leva a /en e o texto está traduzido', () => {
    const english = render('en')
    expect(english).toContain('href="/en/projetos"')
    expect(english).toContain('See projects')
  })

  it('a seta é decorativa e o botão é magnético', () => {
    expect(html).toMatch(/<span aria-hidden="true">→<\/span>/)
    expect(html.match(/class="magnetic"/g)).toHaveLength(1)
  })

  it('o selo de status traz o texto da página de Contato, sem cópia na Home, e o ponto decorativo', () => {
    expect(pt.Home).not.toHaveProperty('HeroStatus')
    expect(en.Home).not.toHaveProperty('HeroStatus')
    expect(textOf(html, /<p class="hero__status"[\s\S]*?<\/p>/)).toBe(
      'Aberto a conversas · resposta em até 2 dias úteis',
    )
    expect(html).toMatch(/class="hero__status-dot"[^>]*aria-hidden="true"/)
    expect(textOf(render('en'), /<p class="hero__status"[\s\S]*?<\/p>/)).toBe(
      'Open to conversations · reply within 2 business days',
    )
  })
})

describe('camadas decorativas e ordem', () => {
  const html = render('pt')

  it('o fundo pontilhado e o ruído são decorativos', () => {
    expect(html).toMatch(
      /class="hero__dots"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="hero__dots"/,
    )
    expect(html).toMatch(
      /<svg[^>]*class="hero__noise"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*class="hero__noise"/,
    )
    expect(html).toContain('feTurbulence')
  })

  it('a ordem do documento é etiqueta, título, apoio, botões, selo e cena', () => {
    const order = [
      'hero__eyebrow',
      'hero__title',
      'hero__lead',
      'hero__actions',
      'hero__status"',
      'hero__scene',
    ]
    const positions = order.map((name) => html.indexOf(name))
    for (const position of positions) expect(position).toBeGreaterThan(-1)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })
})

describe('módulo', () => {
  const source = readFileSync('src/features/home/Hero.tsx', 'utf8')

  it('não há mais o scroll storytelling: sem invólucro, sem trilho e sem progresso da cena', () => {
    for (const path of [
      'src/features/home/HeroStory.tsx',
      'src/features/home/hero-story.css',
      'src/features/home/story.ts',
      'src/features/home/HeroScene.tsx',
    ])
      expect(existsSync(path)).toBe(false)
    expect(source).not.toMatch(/HeroStory|story/)
  })

  it('é de servidor: sem diretiva de cliente e carrega o próprio CSS', () => {
    expect(source).not.toContain("'use client'")
    expect(source).toContain("import './hero.css'")
  })

  it('os links vêm do idioma da página, e não de um prefixo fixo', () => {
    expect(source).toContain('useLocale()')
    expect(source).toContain('localizedHref(')
    expect(source).not.toMatch(/href="\/(pt|en)\//)
  })
})
