import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import { footerLinks } from './footerLinks'
import SiteFooter from './SiteFooter'

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const render = (locale: 'en' | 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <SiteFooter locale={locale} />
    </NextIntlClientProvider>,
  )

const address = footerLinks.email.replace(/^mailto:/, '')

const footer = () => screen.getByRole('contentinfo')

const externalLinks = () =>
  within(footer())
    .getAllByRole('link')
    .filter((link) => /^(https?:|mailto:)/.test(link.getAttribute('href') ?? ''))

const resumeLinks = () =>
  within(footer())
    .getAllByRole('link')
    .filter((link) => link.getAttribute('href')?.startsWith('/files/'))

describe('landmark do rodapé', () => {
  it('é um contentinfo, com o nav rotulado no idioma da página', () => {
    const { unmount } = render('pt')
    expect(within(footer()).getByRole('navigation', { name: 'Rodapé' })).toBeTruthy()
    unmount()
    render('en')
    expect(within(footer()).getByRole('navigation', { name: 'Footer' })).toBeTruthy()
  })

  it('traz a marca com o nome, a frase e a ficha, no idioma da página', () => {
    const { unmount } = render('pt')
    expect(footer().textContent).toContain('Paulo Campos')
    expect(footer().textContent).toContain(pt.Footer.Tagline)
    expect(footer().textContent).toContain(pt.Footer.Sheet)
    unmount()
    render('en')
    expect(footer().textContent).toContain(en.Footer.Tagline)
  })
})

describe('navegação do rodapé', () => {
  it('lista a home, os cinco destinos e a política de IA, no idioma da página', () => {
    render('pt')
    const links = within(screen.getByRole('navigation', { name: 'Rodapé' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
      '/pt/ai-policy',
    ])
    expect(links.map((link) => link.textContent)).toEqual([
      pt.Layout.Nav.home,
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'Contato',
      pt.Footer.AiPolicy,
    ])
  })

  it('em inglês, a política de IA é o último link e leva ao /en/ai-policy', () => {
    render('en')
    const links = within(screen.getByRole('navigation', { name: 'Footer' })).getAllByRole('link')
    const last = links[links.length - 1]
    expect(last.getAttribute('href')).toBe('/en/ai-policy')
    expect(last.textContent).toBe(en.Footer.AiPolicy)
    expect(last.textContent).toBe('AI policy')
  })
})

describe('links externos', () => {
  it('traz e-mail, LinkedIn e GitHub, nessa ordem', () => {
    render('pt')
    expect(externalLinks().map((link) => link.getAttribute('href'))).toEqual([
      footerLinks.email,
      footerLinks.linkedin,
      footerLinks.github,
    ])
  })

  it('o e-mail aparece pelo endereço, pode quebrar depois do @ e fica na mesma aba', () => {
    render('pt')
    const [mail] = externalLinks()
    expect(mail.textContent).toBe(`${address} ↗`)
    const [local, domain] = address.split('@')
    const label = mail.querySelector('span:not([aria-hidden])')
    expect(label?.firstChild?.textContent).toBe(`${local}@`)
    expect(label?.childNodes[1]?.nodeName).toBe('WBR')
    expect(label?.lastChild?.textContent).toBe(domain)
    expect(mail.hasAttribute('target')).toBe(false)
    expect(within(footer()).getByRole('link', { name: address })).toBe(mail)
  })

  it('LinkedIn e GitHub abrem em nova aba com rel seguro e avisam quem usa leitor de tela', () => {
    const { unmount } = render('pt')
    const [, linkedin, github] = externalLinks()
    for (const link of [linkedin, github]) {
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('me noopener noreferrer')
    }
    expect(within(footer()).getByRole('link', { name: 'LinkedIn (abre em nova aba)' })).toBe(
      linkedin,
    )
    expect(within(footer()).getByRole('link', { name: 'GitHub (abre em nova aba)' })).toBe(github)
    unmount()
    render('en')
    expect(within(footer()).getByRole('link', { name: 'GitHub (opens in a new tab)' })).toBeTruthy()
  })
})

describe('currículo', () => {
  it('é um link só, para o PDF do idioma da página, com hreflang e sem lang', () => {
    for (const [locale, file] of [
      ['pt', 'desenvolvedor.pdf'],
      ['en', 'software-engineer.pdf'],
    ] as const) {
      const { unmount } = render(locale)
      const links = resumeLinks()
      expect(links.map((link) => link.getAttribute('href'))).toEqual([`/files/${file}`])
      expect(links[0].getAttribute('hreflang')).toBe(locale)
      expect(links[0].hasAttribute('lang')).toBe(false)
      unmount()
    }
  })

  it('o rótulo é o do artboard, abre em nova aba e avisa o leitor de tela', () => {
    const { unmount } = render('pt')
    const [resume] = resumeLinks()
    expect(resume.textContent).toBe('Currículo (PDF) ↓ (abre em nova aba)')
    expect(within(footer()).getByRole('link', { name: 'Currículo (PDF) (abre em nova aba)' })).toBe(
      resume,
    )
    expect(resume.getAttribute('target')).toBe('_blank')
    expect(resume.getAttribute('rel')).toBe('noopener noreferrer')
    unmount()
    render('en')
    expect(resumeLinks()[0].textContent).toBe('Resume (PDF) ↓ (opens in a new tab)')
  })
})

describe('faixa final e marca', () => {
  it('a faixa final traz os direitos e a licença, sem os rótulos de idioma e de tema', () => {
    for (const locale of ['pt', 'en'] as const) {
      const { unmount } = render(locale)
      const messages = locale === 'pt' ? pt : en
      expect(footer().lastElementChild?.textContent).toBe(
        `${messages.Footer.Rights}${messages.Footer.License}`,
      )
      expect(footer().textContent).not.toMatch(
        /Bilíngue|Bilingual|Tema escuro · claro|Dark · light theme/,
      )
      unmount()
    }
  })
})

describe('eventos do Umami no rodapé', () => {
  it.each([
    ['LinkedIn', 'linkedin'],
    ['GitHub', 'github'],
  ])('o link %s conta como contact-link da rede %s', (name, rede) => {
    render('pt')
    const link = screen.getByRole('link', { name: new RegExp(name) })
    expect(link.getAttribute('data-umami-event')).toBe('contact-link')
    expect(link.getAttribute('data-umami-event-rede')).toBe(rede)
  })

  it('o e-mail conta como contact-link da rede email', () => {
    render('pt')
    const link = within(screen.getByRole('contentinfo'))
      .getAllByRole('link')
      .find((item) => item.getAttribute('href')?.startsWith('mailto:'))
    expect(link?.getAttribute('data-umami-event')).toBe('contact-link')
    expect(link?.getAttribute('data-umami-event-rede')).toBe('email')
  })

  it.each(['pt', 'en'] as const)(
    'o currículo em %s conta como resume-download do idioma',
    (locale) => {
      render(locale)
      const link = screen.getByRole('link', {
        name: new RegExp(`^${escapeRegExp((locale === 'pt' ? pt : en).Footer.ResumeFile)}`),
      })
      expect(link.getAttribute('data-umami-event')).toBe('resume-download')
      expect(link.getAttribute('data-umami-event-idioma')).toBe(locale)
    },
  )
})

describe('licença dos textos no rodapé', () => {
  it.each([
    ['pt', 'Textos sob CC BY-NC 4.0'],
    ['en', 'Texts under CC BY-NC 4.0'],
  ] as const)('em %s, a faixa final diz a licença e leva à seção da política', (locale, text) => {
    render(locale)
    expect((locale === 'pt' ? pt : en).Footer.License).toBe(text)
    const link = within(footer()).getByRole('link', { name: text })
    expect(link.getAttribute('href')).toBe(`/${locale}/ai-policy#licenca`)
  })

  it('não vira link externo: os links de fora continuam sendo só e-mail, LinkedIn e GitHub', () => {
    render('pt')
    expect(externalLinks()).toHaveLength(3)
  })
})
