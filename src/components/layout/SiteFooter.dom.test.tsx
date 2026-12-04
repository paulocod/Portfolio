import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import { footerLinks } from './footerLinks'
import SiteFooter from './SiteFooter'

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

  it('os títulos das colunas são h2 no idioma da página', () => {
    const { unmount } = render('pt')
    expect(
      within(footer())
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(['Navegar', 'Fora daqui', 'Currículo'])
    unmount()
    render('en')
    expect(
      within(footer())
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(['Navigate', 'Elsewhere', 'Resume'])
  })
})

describe('navegação do rodapé', () => {
  it('lista a home e os cinco destinos, no idioma da página', () => {
    render('pt')
    const links = within(screen.getByRole('navigation', { name: 'Rodapé' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
    ])
    expect(links.map((link) => link.textContent)).toEqual([
      'Home',
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'Contato',
    ])
  })

  it('em inglês os destinos levam a /en', () => {
    render('en')
    const links = within(screen.getByRole('navigation', { name: 'Footer' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/en',
      '/en/sobre',
      '/en/projetos',
      '/en/experiencia',
      '/en/journal',
      '/en/contato',
    ])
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
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    }
    expect(within(footer()).getByRole('link', { name: 'LinkedIn (abre em nova aba)' })).toBe(
      linkedin,
    )
    expect(within(footer()).getByRole('link', { name: 'GitHub (abre em nova aba)' })).toBe(github)
    unmount()
    render('en')
    expect(within(footer()).getByRole('link', { name: 'GitHub (opens in a new tab)' })).toBeTruthy()
  })

  it('a seta de saída é decorativa', () => {
    render('pt')
    for (const link of externalLinks()) {
      const arrow = [...link.querySelectorAll('span')].find((span) => span.textContent === '↗')
      expect(arrow && isInaccessible(arrow)).toBe(true)
    }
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
  it('a faixa final traz só os direitos, sem os rótulos de idioma e de tema', () => {
    for (const locale of ['pt', 'en'] as const) {
      const { unmount } = render(locale)
      expect(footer().lastElementChild?.textContent).toBe('© 2026 Paulo Campos')
      expect(footer().textContent).not.toMatch(
        /Bilíngue|Bilingual|Tema escuro · claro|Dark · light theme/,
      )
      unmount()
    }
  })

  it('o japonês declara o idioma e, com o sol e a bolinha, fica fora do leitor de tela', () => {
    render('pt')
    const japanese = footer().querySelector('[lang="ja"]') as HTMLElement
    expect(japanese.textContent).toBe('作品集')
    expect(isInaccessible(japanese)).toBe(true)
    for (const svg of footer().querySelectorAll('svg'))
      expect(isInaccessible(svg as unknown as HTMLElement)).toBe(true)
    const dot = [...footer().querySelectorAll('span')].find(
      (span) => span.nextSibling?.textContent === 'Paulo Campos',
    )
    expect(dot && isInaccessible(dot)).toBe(true)
  })
})
