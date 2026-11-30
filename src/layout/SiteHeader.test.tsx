import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import { SiteHeaderView } from './SiteHeaderView'
import { visibleText } from './testHtml'

const render = (locale: 'en' | 'pt', pathname: string) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <SiteHeaderView locale={locale} pathname={pathname} />
    </NextIntlClientProvider>,
  )

const links = (html: string, container: RegExp): { href: string; text: string; tag: string }[] => {
  const inner = container.exec(html)?.[1] ?? ''
  return [...inner.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    tag: attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content),
  }))
}

const NAV = /<nav\b[^>]*class="site-nav"[^>]*>([\s\S]*?)<\/nav>/

describe('landmarks do cabeçalho', () => {
  const html = render('pt', '/pt')

  it('é um header com um nav principal rotulado', () => {
    expect(html).toMatch(/^<header\b/)
    expect(html).toContain('<nav aria-label="Principal" class="site-nav">')
  })

  it('o rótulo do nav segue o idioma', () => {
    expect(render('en', '/en')).toContain('<nav aria-label="Primary" class="site-nav">')
  })
})

describe('botão de parar as animações', () => {
  const html = render('pt', '/pt')

  it('fica nas ferramentas do topo, logo depois do botão de tema', () => {
    expect(html.indexOf('class="theme-toggle"')).toBeGreaterThan(-1)
    expect(html.indexOf('class="theme-toggle"')).toBeLessThan(html.indexOf('class="motion-toggle"'))
    const tools =
      /<div class="site-header__tools">([\s\S]*?)<\/div><\/div><\/div>/.exec(html)?.[1] ?? ''
    expect(tools).toContain('class="motion-toggle"')
  })
})

describe('menu', () => {
  it('tem cinco itens, com o contato como CTA no fim', () => {
    const items = links(render('pt', '/pt'), NAV)
    expect(items.map((item) => item.href)).toEqual([
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/lab',
      '/pt/contato',
    ])
    expect(items.at(-1)?.tag).toContain('site-cta')
    expect(items.slice(0, -1).every((item) => item.tag.includes('site-nav__link'))).toBe(true)
  })

  it('mostra numeração e rótulo do design, no idioma da página', () => {
    expect(links(render('pt', '/pt'), NAV).map((item) => item.text)).toEqual([
      '02 Sobre',
      '03 Projetos',
      '04 Experiência',
      '05 Escrita e Lab',
      '06 Contato →',
    ])
    expect(links(render('en', '/en'), NAV).map((item) => item.text)).toEqual([
      '02 About',
      '03 Projects',
      '04 Experience',
      '05 Writing & Lab',
      '06 Contact →',
    ])
  })

  it('os links levam ao idioma da página', () => {
    for (const item of links(render('en', '/en'), NAV)) expect(item.href).toMatch(/^\/en\//)
  })
})

describe('botão magnético do CTA', () => {
  const html = render('pt', '/pt')

  it('só o CTA de contato é magnético, e o link continua sendo o filho direto', () => {
    expect(html.match(/class="magnetic"/g)).toHaveLength(1)
    expect(html).toMatch(
      /<span class="magnetic"><span class="magnetic__inner"><a [^>]*class="site-cta"/,
    )
  })

  it('os itens do menu não são magnéticos', () => {
    const nav = NAV.exec(html)?.[1] ?? ''
    const links = nav.match(/<a [^>]*class="site-nav__link"/g) ?? []
    expect(links).toHaveLength(4)
    expect(nav.indexOf('class="magnetic"')).toBeGreaterThan(nav.lastIndexOf('site-nav__link'))
  })

  it('o CTA mantém o destino e o item ativo', () => {
    const active = render('pt', '/pt/contato')
    expect(active).toMatch(
      /class="site-cta"[^>]*aria-current="page"|aria-current="page"[^>]*class="site-cta"/,
    )
    expect(html).toContain('href="/pt/contato"')
  })
})

describe('item ativo', () => {
  const activeOf = (pathname: string) =>
    links(render('pt', pathname), NAV)
      .filter((item) => item.tag.includes('aria-current="page"'))
      .map((item) => item.href)

  it('marca com aria-current=page só a página atual', () => {
    expect(activeOf('/pt/sobre')).toEqual(['/pt/sobre'])
    expect(activeOf('/pt/lab')).toEqual(['/pt/lab'])
  })

  it('uma página filha mantém o pai ativo', () => {
    expect(activeOf('/pt/projetos/caso-1')).toEqual(['/pt/projetos'])
  })

  it('o contato ativo é o CTA', () => {
    expect(activeOf('/pt/contato')).toEqual(['/pt/contato'])
  })

  it('na home e em rota desconhecida nenhum fica ativo', () => {
    expect(activeOf('/pt')).toEqual([])
    expect(activeOf('/pt/qualquer-coisa')).toEqual([])
  })
})

describe('logo', () => {
  it('leva à home do idioma e fica ativo na home', () => {
    const html = render('pt', '/pt')
    const logo = /<a\b[^>]*class="site-logo"[^>]*>/.exec(html)?.[0] ?? ''
    expect(logo).toContain('href="/pt"')
    expect(logo).toContain('aria-current="page"')
    expect(render('pt', '/pt/sobre')).not.toMatch(/class="site-logo"[^>]*aria-current/)
  })
})

describe('idioma', () => {
  const group = /<nav\b[^>]*class="lang-switch"[^>]*>([\s\S]*?)<\/nav>/

  it('são dois links com hreflang e o idioma atual marcado', () => {
    const html = render('pt', '/pt/projetos')
    const items = links(html, group)
    expect(items.map((item) => item.href)).toEqual(['/pt/projetos', '/en/projetos'])
    expect(items[0].tag).toContain('hrefLang="pt"')
    expect(items[1].tag).toContain('hrefLang="en"')
    expect(items[0].tag).toContain('aria-current="true"')
    expect(items[1].tag).not.toContain('aria-current')
  })

  it('ficam fora da cortina de página, porque trocar de idioma recarrega a página', () => {
    const items = links(render('pt', '/pt'), group)
    expect(items).toHaveLength(2)
    for (const item of items) expect(item.tag).toContain('data-transition="off"')
  })

  it('o nome acessível de cada link contém o texto visível', () => {
    const items = links(render('pt', '/pt'), group)
    for (const item of items) {
      const label = /aria-label="([^"]*)"/.exec(item.tag)?.[1] ?? ''
      expect(label.toLowerCase()).toContain(item.text.toLowerCase())
    }
  })

  it('o grupo tem rótulo no idioma da página', () => {
    expect(render('pt', '/pt')).toMatch(
      /class="lang-switch"[^>]*aria-label="Idioma"|aria-label="Idioma"[^>]*class="lang-switch"/,
    )
    expect(render('en', '/en')).toMatch(/aria-label="Language"/)
  })
})

describe('ferramentas', () => {
  it('traz o botão de tema com aria-pressed ao lado do idioma', () => {
    const html = render('pt', '/pt')
    expect(html).toContain('aria-pressed=')
    expect(html.indexOf('lang-switch')).toBeLessThan(html.indexOf('theme-toggle'))
  })

  it('mostra a função profissional na barra superior', () => {
    expect(render('pt', '/pt')).toContain('Backend / Software Engineer · Tech lead')
  })
})

describe('o componente que lê a rota', () => {
  const source = readFileSync('src/layout/SiteHeader.tsx', 'utf8')

  it('lê o caminho e o idioma e entrega à visão', () => {
    expect(source).toContain('usePathname')
    expect(source).toContain('useLocale')
    expect(source).toContain('<SiteHeaderView')
  })
})
