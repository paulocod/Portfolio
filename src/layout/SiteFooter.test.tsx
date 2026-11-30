import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import { footerLinks } from './footerLinks'
import SiteFooter from './SiteFooter'
import { visibleText } from './testHtml'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <SiteFooter locale={locale} />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content),
  }))

describe('landmark do rodapé', () => {
  const html = render('pt')

  it('é um footer, com o nav rotulado no idioma da página', () => {
    expect(html).toMatch(/^<footer\b[^>]*class="site-footer"/)
    expect(html).toMatch(/<nav\b[^>]*aria-label="Rodapé"/)
    expect(render('en')).toMatch(/<nav\b[^>]*aria-label="Footer"/)
  })

  it('o conteúdo fica no contêiner, com a grade própria do rodapé', () => {
    expect(html).toMatch(/class="page-container site-footer__main"/)
    expect(html).not.toContain('grid-12')
  })

  it('a faixa final ocupa a largura toda e o texto fica no contêiner', () => {
    expect(html).toMatch(
      /<div class="site-footer__bottom"><div class="page-container site-footer__bottom-inner">/,
    )
  })

  it('o texto do tema tem classe própria, para sumir no mobile', () => {
    expect(html).toMatch(/<span class="site-footer__note">/)
  })
})

describe('navegação do rodapé', () => {
  it('lista a home e os cinco destinos, no idioma da página', () => {
    const nav =
      /<nav\b[^>]*aria-label="Rodapé"[^>]*>([\s\S]*?)<\/nav>/.exec(render('pt'))?.[1] ?? ''
    expect(anchors(nav).map((item) => item.href)).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/lab',
      '/pt/contato',
    ])
    expect(anchors(nav).map((item) => item.text)).toEqual([
      '01 Home',
      '02 Sobre',
      '03 Projetos',
      '04 Experiência',
      '05 Escrita e Lab',
      '06 Contato',
    ])
  })

  it('em inglês os destinos levam a /en', () => {
    const nav =
      /<nav\b[^>]*aria-label="Footer"[^>]*>([\s\S]*?)<\/nav>/.exec(render('en'))?.[1] ?? ''
    for (const item of anchors(nav)) expect(item.href).toMatch(/^\/en(\/|$)/)
  })
})

describe('links externos', () => {
  const html = render('pt')
  const external = anchors(html).filter((item) => /^(https?:|mailto:)/.test(item.href))

  it('traz e-mail, LinkedIn e GitHub', () => {
    expect(external.map((item) => item.href)).toEqual([
      footerLinks.email,
      footerLinks.linkedin,
      footerLinks.github,
    ])
  })

  it('abrem em nova aba com rel seguro e avisam quem usa leitor de tela', () => {
    for (const item of external.filter((link) => link.href.startsWith('http'))) {
      expect(item.attributes).toContain('target="_blank"')
      expect(item.attributes).toContain('rel="noopener noreferrer"')
      expect(item.text).toContain('(abre em nova aba)')
    }
  })
})

describe('currículo', () => {
  it('oferece os dois PDFs, qualquer que seja o idioma da página', () => {
    for (const locale of ['pt', 'en'] as const) {
      const hrefs = anchors(render(locale)).map((item) => item.href)
      expect(hrefs).toContain('/files/desenvolvedor.pdf')
      expect(hrefs).toContain('/files/software-engineer.pdf')
    }
  })

  it('cada PDF declara o idioma do arquivo em hreflang, qualquer que seja o idioma da página', () => {
    for (const locale of ['pt', 'en'] as const) {
      const items = anchors(render(locale))
      expect(items.find((item) => item.href === '/files/desenvolvedor.pdf')?.attributes).toMatch(
        /hreflang="pt"/i,
      )
      expect(
        items.find((item) => item.href === '/files/software-engineer.pdf')?.attributes,
      ).toMatch(/hreflang="en"/i)
    }
  })

  it('lang só marca o texto que está em outro idioma: "PDF in English" em qualquer página', () => {
    for (const locale of ['pt', 'en'] as const) {
      const items = anchors(render(locale))
      const portuguese = items.find((item) => item.href === '/files/desenvolvedor.pdf')
      const english = items.find((item) => item.href === '/files/software-engineer.pdf')
      expect(portuguese?.attributes).not.toMatch(/\slang=/)
      expect(english?.attributes).toMatch(/\slang="en"/)
    }
  })

  it('os arquivos existem em public/files', () => {
    for (const file of ['desenvolvedor.pdf', 'software-engineer.pdf']) {
      expect(readFileSync(`public/files/${file}`).length).toBeGreaterThan(0)
    }
  })
})

describe('faixa final e marca', () => {
  it('mostra direitos, idiomas e tema no idioma da página', () => {
    const html = render('pt')
    expect(html).toContain('© 2026 Paulo Campos')
    expect(html).toContain('Bilíngue · PT / EN')
    expect(html).toContain('Tema escuro · claro')
    expect(render('en')).toContain('Bilingual · PT / EN')
  })

  it('o texto japonês e o sol são decorativos e o japonês declara o idioma', () => {
    const html = render('pt')
    expect(html).toMatch(
      /<span[^>]*lang="ja"[^>]*aria-hidden="true"[^>]*>作品集<\/span>|<span[^>]*aria-hidden="true"[^>]*lang="ja"[^>]*>作品集<\/span>/,
    )
    expect(html).toMatch(
      /<svg[^>]*class="site-footer__sun"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*class="site-footer__sun"/,
    )
  })
})

describe('dados dos links', () => {
  it('são endereços completos e sem marcador de conteúdo pendente', () => {
    expect(footerLinks.email).toMatch(/^mailto:[^@\s]+@[^@\s]+$/)
    expect(footerLinks.linkedin).toMatch(/^https:\/\//)
    expect(footerLinks.github).toBe('https://github.com/paulocod')
    for (const value of Object.values(footerLinks)) expect(value).not.toContain('PLACEHOLDER')
  })
})
