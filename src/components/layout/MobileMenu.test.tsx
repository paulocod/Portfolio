import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
import { MobileMenu } from './MobileMenu'
import { visibleText } from './testHtml'

const render = (locale: 'en' | 'pt', pathname: string) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <MobileMenu locale={locale} pathname={pathname} />
    </NextIntlClientProvider>,
  )

const panelOf = (html: string) =>
  /<div\b[^>]*id="menu-principal"[^>]*>([\s\S]*)<\/div><\/div>$/.exec(html)?.[1] ?? ''

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content),
  }))

describe('botão que abre o menu', () => {
  const html = render('pt', '/pt')

  it('é um botão com nome, fechado, ligado ao painel', () => {
    expect(html).toMatch(/<button[^>]*aria-label="Abrir menu"/)
    expect(html).toMatch(/<button[^>]*aria-expanded="false"/)
    expect(html).toMatch(/<button[^>]*aria-controls="menu-principal"/)
  })

  it('é o IconButton dos componentes base, com o ícone de três linhas', () => {
    const opener = /<div class="mobile-menu__opener">([\s\S]*?)<\/button>/.exec(html)?.[1] ?? ''
    expect(opener).toContain('class="ui-icon-button"')
    expect(opener).toMatch(/<svg\b[^>]*class="menu-icon"/)
    expect([...opener.matchAll(/<path\b[^>]*d="([^"]*)"/g)].map(([, d]) => d)).toEqual([
      'M4 7h16',
      'M4 12h16',
      'M4 17h16',
    ])
  })

  it('o nome segue o idioma', () => {
    expect(render('en', '/en')).toMatch(/<button[^>]*aria-label="Open menu"/)
  })
})

describe('painel fechado', () => {
  const html = render('pt', '/pt')

  it('é um diálogo modal nomeado, escondido e fora do teclado enquanto fechado', () => {
    expect(html).toMatch(/<div\b[^>]*id="menu-principal"/)
    const tag = /<div\b[^>]*id="menu-principal"[^>]*>/.exec(html)?.[0] ?? ''
    expect(tag).toContain('role="dialog"')
    expect(tag).toContain('aria-modal="true"')
    expect(tag).toContain('aria-label="Menu principal"')
    expect(tag).toMatch(/\shidden(=""|\s|>)/)
  })
})

describe('itens do menu', () => {
  const html = render('pt', '/pt/projetos')
  const nav = /<nav\b[^>]*class="mobile-menu__nav"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ''

  it('lista a home, os quatro destinos e o contato, no idioma da página', () => {
    expect(anchors(nav).map((item) => item.href)).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
    ])
    expect(anchors(nav).map((item) => item.text)).toEqual([
      '01 Início',
      '02 Sobre',
      '03 Projetos',
      '04 Experiência',
      '05 Conteúdo',
      '06 Contato →',
    ])
  })

  it('em inglês, a home é "Home", uma vez só', () => {
    const english =
      /<nav\b[^>]*class="mobile-menu__nav"[^>]*>([\s\S]*?)<\/nav>/.exec(render('en', '/en'))?.[1] ??
      ''
    const texts = anchors(english).map((item) => item.text)
    expect(texts[0]).toBe('01 Home')
    expect(texts.filter((text) => text.endsWith('Home'))).toHaveLength(1)
    expect(texts.map((text) => text.slice(0, 2))).toEqual(['01', '02', '03', '04', '05', '06'])
  })

  it('em inglês, os destinos levam a /en', () => {
    const english = /<nav\b[^>]*class="mobile-menu__nav"[^>]*>([\s\S]*?)<\/nav>/.exec(
      render('en', '/en'),
    )?.[1]
    for (const item of anchors(english ?? '')) expect(item.href).toMatch(/^\/en(\/|$)/)
  })

  it('só o destino da página atual leva aria-current', () => {
    const current = anchors(nav).filter((item) => item.attributes.includes('aria-current="page"'))
    expect(current.map((item) => item.href)).toEqual(['/pt/projetos'])
  })

  it('na home, é a home que leva aria-current', () => {
    const home = /<nav\b[^>]*class="mobile-menu__nav"[^>]*>([\s\S]*?)<\/nav>/.exec(
      render('pt', '/pt'),
    )?.[1]
    expect(
      anchors(home ?? '')
        .filter((item) => item.attributes.includes('aria-current="page"'))
        .map((item) => item.href),
    ).toEqual(['/pt'])
  })

  it('o contato é o único com a classe de chamada', () => {
    const cta = anchors(nav).filter((item) => item.attributes.includes('mobile-menu__cta'))
    expect(cta.map((item) => item.href)).toEqual(['/pt/contato'])
  })

  it('o nav tem o mesmo nome do nav principal', () => {
    expect(html).toMatch(/<nav\b[^>]*aria-label="Principal"[^>]*class="mobile-menu__nav"/)
  })
})

describe('rodapé do painel', () => {
  const html = render('pt', '/pt')

  it('traz o seletor de idioma e o botão de tema', () => {
    expect(panelOf(html)).toContain('class="lang-switch"')
    expect(panelOf(html)).toContain('data-toggle="theme"')
  })

  it('traz o botão de parar as animações, depois do de tema', () => {
    const panel = panelOf(html)
    expect(panel).toContain('data-toggle="motion"')
    expect(panel.indexOf('data-toggle="theme"')).toBeLessThan(panel.indexOf('data-toggle="motion"'))
  })

  it('o sol é decorativo e o japonês não aparece, como no artboard MenuM', () => {
    expect(panelOf(html)).not.toContain('作品集')
    expect(panelOf(html)).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*class="mobile-menu__sun"|<svg[^>]*class="mobile-menu__sun"[^>]*aria-hidden="true"/,
    )
  })
})

describe('botão de fechar', () => {
  it('está no painel, com nome e ícone decorativo', () => {
    const html = render('pt', '/pt')
    expect(panelOf(html)).toMatch(/<button[^>]*aria-label="Fechar menu"/)
    expect(panelOf(html)).toMatch(/<button[^>]*class="mobile-menu__close"/)
  })

  it('usa as mesmas linhas do ícone de abrir, na variante que o CSS cruza em X', () => {
    const close =
      /<button[^>]*class="mobile-menu__close"[^>]*>([\s\S]*?)<\/button>/.exec(
        panelOf(render('pt', '/pt')),
      )?.[1] ?? ''
    expect(close).toMatch(/^<svg\b[^>]*class="menu-icon menu-icon--close"[^>]*aria-hidden="true"/)
    expect([...close.matchAll(/<path\b[^>]*d="([^"]*)"/g)].map(([, d]) => d)).toEqual([
      'M4 7h16',
      'M4 12h16',
      'M4 17h16',
    ])
  })
})
