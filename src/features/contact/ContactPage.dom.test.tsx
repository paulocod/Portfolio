import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contactLinks } from '@/lib/content/contactLinks'
import { en, pt } from '@/messages'
import ContactPage from './ContactPage'

const EMAIL = 'paulo.campos.dev@gmail.com'

const render = (locale: 'en' | 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ContactPage />
    </NextIntlClientProvider>,
  )

const section = () => screen.getByRole('region', { name: 'Vamos conversar?' })
const emailLink = () => screen.getByRole('link', { name: EMAIL })
const copyButton = () => screen.getByRole('button', { name: 'Copiar e-mail' })

beforeEach(() => {
  document.documentElement.classList.add('js')
})

afterEach(() => {
  document.documentElement.classList.remove('js')
  window.getSelection()?.removeAllRanges()
  Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
})

describe('página de contato em português', () => {
  it('tem um h1 só, "Vamos conversar?", em duas linhas, que nomeia a seção', () => {
    render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.textContent).toBe('Vamos conversar?')
    expect([...title.children].map((node) => node.textContent)).toEqual(['Vamos', 'conversar?'])
    expect(section()).toBeTruthy()
  })

  it('não declara landmarks próprios', () => {
    render('pt')
    for (const role of ['main', 'banner', 'contentinfo', 'navigation'] as const)
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
  })
})

describe('e-mail em destaque', () => {
  it('é link mailto no mesmo contexto, legível sem JavaScript', () => {
    render('pt')
    expect(emailLink().getAttribute('href')).toBe(`mailto:${EMAIL}`)
    expect(emailLink().hasAttribute('target')).toBe(false)
    expect(emailLink().textContent).toBe(EMAIL)
  })
})

describe('LinkedIn e GitHub', () => {
  it('são botões secundários que abrem em nova aba com rel seguro e aviso', () => {
    render('pt')
    const links = [
      screen.getByRole('link', { name: 'LinkedIn (abre em nova aba)' }),
      screen.getByRole('link', { name: 'GitHub (abre em nova aba)' }),
    ]
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      contactLinks.linkedin,
      contactLinks.github,
    ])
    for (const link of links) {
      expect(link.className).toBe('ui-button ui-button--secondary contact-hero__link')
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(isInaccessible(within(link).getByText('(abre em nova aba)'))).toBe(false)
    }
  })

  it('todo link externo tem rel seguro, e nenhum link tem href vazio nem "#"', () => {
    const { container } = render('pt')
    const links = [...container.querySelectorAll('a')]
    expect(links).toHaveLength(3)
    for (const link of links) {
      const href = link.getAttribute('href') ?? ''
      expect(href).not.toBe('')
      expect(href).not.toBe('#')
      if (href.startsWith('https://')) {
        expect(link.getAttribute('target')).toBe('_blank')
        expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      }
    }
  })
})

describe('copiar e-mail', () => {
  it('sem JavaScript fica escondido; o e-mail segue como link', () => {
    document.documentElement.classList.remove('js')
    render('pt')
    expect(screen.queryByRole('button')).toBeNull()
    expect(emailLink()).toBeTruthy()
  })

  it('copia o endereço sem a quebra, e o rótulo e o aviso vêm das mensagens', async () => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void written.push(text) },
      configurable: true,
    })
    const { container } = render('pt')
    await userEvent.click(copyButton())
    expect(written).toEqual([EMAIL])
    const copied = await screen.findByRole('button', { name: 'Copiado ✓' })
    expect(document.activeElement).toBe(copied)
    expect(container.querySelector('output')?.textContent?.trim()).toBe('E-mail copiado.')
  })

  it('sem área de transferência, seleciona o e-mail em destaque e avisa', async () => {
    const { container } = render('pt')
    await userEvent.click(copyButton())
    await screen.findByRole('button', { name: 'E-mail selecionado' })
    const selection = window.getSelection() as Selection
    expect(selection.toString()).toBe(EMAIL)
    expect(emailLink().contains(selection.anchorNode)).toBe(true)
    expect(container.querySelector('output')?.textContent?.trim()).toBe(
      'Não deu para copiar. O e-mail ficou selecionado para você copiar.',
    )
  })
})

describe('página de contato em inglês', () => {
  it('traduz sobretítulo, título, botões e status', () => {
    const { container } = render('en')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Shall we talk?')
    expect(container.textContent).toContain('Contact · 連絡')
    expect(screen.getByRole('link', { name: 'LinkedIn (opens in a new tab)' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'GitHub (opens in a new tab)' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy email' })).toBeTruthy()
    expect(container.textContent).toContain('Open to conversations · reply within 2 business days')
  })
})
