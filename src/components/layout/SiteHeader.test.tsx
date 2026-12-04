import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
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

describe('uma barra só', () => {
  const html = render('pt', '/pt')

  it('não tem a faixa de cima com o cargo', () => {
    expect(html).not.toContain('site-header__top')
    expect(html).not.toContain('Backend / Software Engineer')
  })

  it('o nav traz links, idioma, ferramentas e o CTA, nessa ordem', () => {
    const nav = NAV.exec(html)?.[1] ?? ''
    const order = ['site-nav__link', 'lang-switch', 'site-header__tools', 'site-cta'].map((name) =>
      nav.indexOf(name),
    )
    expect(order.every((index) => index > -1)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })
})

describe('botões de tema e de pausa', () => {
  const html = render('pt', '/pt')
  const tools = /<span class="site-header__tools">([\s\S]*?)<\/span><a/.exec(html)?.[1] ?? ''

  it('são dois IconButton, o de tema antes do de pausa', () => {
    const buttons = tools.match(/<button[^>]*>/g) ?? []
    expect(buttons).toHaveLength(2)
    for (const button of buttons) expect(button).toContain('class="ui-icon-button"')
    expect(buttons[0]).toContain('data-toggle="theme"')
    expect(buttons[1]).toContain('data-toggle="motion"')
  })
})

describe('menu', () => {
  it('tem seis itens, do Início ao contato como CTA no fim', () => {
    const items = links(render('pt', '/pt'), NAV).filter(
      (item) => !item.tag.includes('lang-switch'),
    )
    expect(items.map((item) => item.href)).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
    ])
    expect(items.at(-1)?.tag).toContain('site-cta')
    expect(items.slice(0, -1).every((item) => item.tag.includes('site-nav__link'))).toBe(true)
  })

  it('mostra só o rótulo do design, sem numeração, no idioma da página', () => {
    const texts = (locale: 'pt' | 'en') =>
      links(render(locale, `/${locale}`), NAV)
        .filter((item) => !item.tag.includes('lang-switch'))
        .map((item) => item.text)
    expect(texts('pt')).toEqual([
      'Início',
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'Contato →',
    ])
    expect(texts('en')).toEqual(['Home', 'About', 'Projects', 'Experience', 'Journal', 'Contact →'])
    expect(render('pt', '/pt')).not.toContain('site-nav__number')
  })

  it('os links levam ao idioma da página', () => {
    for (const item of links(render('en', '/en'), NAV).filter(
      (entry) => !entry.tag.includes('lang-switch'),
    ))
      expect(item.href).toMatch(/^\/en(\/|$)/)
  })

  it('o CTA é um link chapado, sem o botão magnético', () => {
    const html = render('pt', '/pt')
    expect(html).not.toContain('class="magnetic"')
    expect(html).toMatch(/<a [^>]*class="site-cta"[^>]*href="\/pt\/contato"/)
  })
})

describe('item ativo', () => {
  const activeOf = (pathname: string) =>
    links(render('pt', pathname), NAV)
      .filter((item) => !item.tag.includes('lang-switch'))
      .filter((item) => item.tag.includes('aria-current="page"'))
      .map((item) => item.href)

  it('marca com aria-current=page só a página atual', () => {
    expect(activeOf('/pt/sobre')).toEqual(['/pt/sobre'])
    expect(activeOf('/pt/journal')).toEqual(['/pt/journal'])
  })

  it('uma página filha mantém o pai ativo', () => {
    expect(activeOf('/pt/projetos/caso-1')).toEqual(['/pt/projetos'])
  })

  it('o contato ativo é o CTA', () => {
    expect(activeOf('/pt/contato')).toEqual(['/pt/contato'])
  })

  it('na home é o Início que fica ativo, só ele', () => {
    expect(activeOf('/pt')).toEqual(['/pt'])
    expect(activeOf('/pt/sobre')).not.toContain('/pt')
  })

  it('em rota desconhecida nenhum fica ativo', () => {
    expect(activeOf('/pt/qualquer-coisa')).toEqual([])
  })
})

describe('logo', () => {
  it('leva à home do idioma e não duplica a marca de página atual do item Início', () => {
    const html = render('pt', '/pt')
    const logo = /<a\b[^>]*class="site-logo"[^>]*>/.exec(html)?.[0] ?? ''
    expect(logo).toContain('href="/pt"')
    expect(logo).not.toContain('aria-current')
    expect(html.match(/aria-current="page"/g)).toHaveLength(2)
  })
})

describe('idioma', () => {
  const group = /<fieldset\b[^>]*class="lang-switch"[^>]*>([\s\S]*?)<\/fieldset>/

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

  it('é um grupo dentro do nav principal, não outro nav', () => {
    const html = render('pt', '/pt')
    expect(html).toMatch(/<fieldset[^>]*class="lang-switch"/)
    expect(html).not.toMatch(/<nav[^>]*lang-switch/)
  })

  it('o grupo tem rótulo no idioma da página', () => {
    expect(render('pt', '/pt')).toMatch(
      /class="lang-switch"[^>]*aria-label="Idioma"|aria-label="Idioma"[^>]*class="lang-switch"/,
    )
    expect(render('en', '/en')).toMatch(/aria-label="Language"/)
  })
})

describe('ferramentas', () => {
  it('traz o botão de tema com aria-pressed depois do idioma', () => {
    const html = render('pt', '/pt')
    expect(html).toContain('aria-pressed=')
    expect(html.indexOf('lang-switch')).toBeLessThan(html.indexOf('data-toggle="theme"'))
  })
})

describe('o componente que lê a rota', () => {
  const source = readFileSync('src/components/layout/SiteHeader.tsx', 'utf8')

  it('lê o caminho e o idioma e entrega à visão', () => {
    expect(source).toContain('usePathname')
    expect(source).toContain('useLocale')
    expect(source).toContain('<SiteHeaderView')
  })
})
