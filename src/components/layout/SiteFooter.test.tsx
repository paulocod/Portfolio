import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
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

  it('os textos vêm do namespace próprio do rodapé', () => {
    const source = readFileSync('src/components/layout/SiteFooter.tsx', 'utf8')
    expect(source).toContain("useTranslations('Footer')")
    expect(source).not.toContain("'Layout.Footer'")
    expect(pt.Footer.Navigate).toBe('Navegar')
    expect(en.Footer.Navigate).toBe('Navigate')
  })

  it('a faixa dupla vem antes da grade, com a marca de bolinha e nome', () => {
    expect(html.indexOf('site-footer__rule')).toBeLessThan(html.indexOf('site-footer__main'))
    expect(html).toMatch(
      /class="site-footer__name"><span class="site-footer__dot" aria-hidden="true"><\/span>Paulo Campos/,
    )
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
      '/pt/journal',
      '/pt/contato',
    ])
    expect(anchors(nav).map((item) => item.text)).toEqual([
      'Home',
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'Contato',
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

  it('o e-mail aparece pelo endereço, como no artboard, e todos levam a seta de saída', () => {
    const address = footerLinks.email.replace(/^mailto:/, '')
    expect(external[0].text).toBe(`${address} ↗`)
    expect(external.slice(1).map((item) => item.text)).toEqual([
      'LinkedIn ↗ (abre em nova aba)',
      'GitHub ↗ (abre em nova aba)',
    ])
  })

  it('o e-mail pode quebrar logo depois do @, num item só, e o mailto continua o endereço puro', () => {
    const [local, domain] = footerLinks.email.replace(/^mailto:/, '').split('@')
    const mail = /<a\b[^>]*href="mailto:[^"]*"[^>]*>([\s\S]*?)<\/a>/.exec(html)
    expect(mail?.[0]).toContain(`href="${footerLinks.email}"`)
    expect(mail?.[1]).toContain(
      `<span class="site-footer__address">${local}@<wbr/>${domain}</span>`,
    )
  })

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
  const resumes = (locale: 'en' | 'pt') =>
    anchors(render(locale)).filter((item) => item.href.startsWith('/files/'))

  it('é um link só, para o PDF do idioma da página', () => {
    expect(resumes('pt').map((item) => item.href)).toEqual(['/files/desenvolvedor.pdf'])
    expect(resumes('en').map((item) => item.href)).toEqual(['/files/software-engineer.pdf'])
  })

  it('declara o idioma do arquivo em hreflang e não precisa de lang, porque o rótulo está no idioma da página', () => {
    for (const locale of ['pt', 'en'] as const) {
      const [resume] = resumes(locale)
      expect(resume.attributes).toMatch(new RegExp(`hreflang="${locale}"`, 'i'))
      expect(resume.attributes).not.toMatch(/\slang=/)
    }
  })

  it('o rótulo é o do artboard no idioma da página, abre em nova aba e avisa o leitor de tela', () => {
    const [portuguese] = resumes('pt')
    expect(portuguese.text).toBe('Currículo (PDF) ↓ (abre em nova aba)')
    expect(portuguese.attributes).toContain('target="_blank"')
    expect(portuguese.attributes).toContain('rel="noopener noreferrer"')
    expect(resumes('en')[0].text).toBe('Resume (PDF) ↓ (opens in a new tab)')
  })

  it('os arquivos existem em public/files', () => {
    for (const file of ['desenvolvedor.pdf', 'software-engineer.pdf']) {
      expect(readFileSync(`public/files/${file}`).length).toBeGreaterThan(0)
    }
  })
})

describe('faixa final e marca', () => {
  it('a faixa final traz só os direitos, sem os rótulos de idioma e de tema', () => {
    for (const locale of ['pt', 'en'] as const) {
      const bottom =
        /<div class="page-container site-footer__bottom-inner">([\s\S]*?)<\/div>/.exec(
          render(locale),
        )?.[1] ?? ''
      expect(visibleText(bottom)).toBe('© 2026 Paulo Campos')
    }
    expect(render('pt')).not.toMatch(/Bilíngue|Tema escuro · claro/)
    expect(render('en')).not.toMatch(/Bilingual|Dark · light theme/)
  })

  it('as mensagens dos rótulos removidos saem dos dois idiomas', () => {
    for (const messages of [pt, en]) {
      expect(messages.Footer).not.toHaveProperty('Bilingual')
      expect(messages.Footer).not.toHaveProperty('ThemeNote')
    }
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
