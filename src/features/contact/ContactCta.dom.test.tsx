import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contactLinks } from '@/lib/content/contactLinks'
import { en, pt } from '@/messages'
import ContactCta from './ContactCta'

const EMAIL = 'paulo.campos.dev@gmail.com'

const render = (locale: 'en' | 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ContactCta />
    </NextIntlClientProvider>,
  )

const emailLink = () => screen.getByRole('link', { name: EMAIL })

beforeEach(() => {
  document.documentElement.classList.add('js')
})

afterEach(() => {
  document.documentElement.classList.remove('js')
  window.getSelection()?.removeAllRanges()
  Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
})

describe('Vamos conversar? na Home', () => {
  it('é uma seção nomeada pelo h2, sem h1', () => {
    render('pt')
    const title = screen.getByRole('heading', { level: 2 })
    expect(title.textContent).toBe('Vamos conversar?')
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    expect(screen.getByRole('region', { name: 'Vamos conversar?' }).contains(title)).toBe(true)
  })

  it('a etiqueta não tem número e marca o japonês', () => {
    const { container } = render('pt')
    expect(screen.getByText(/^Contato ·/).textContent).toBe('Contato · 連絡')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('連絡')
  })

  it('o fundo pontilhado e o ponto do status são decorativos', () => {
    const { container } = render('pt')
    expect(isInaccessible(container.querySelector('.contact-cta__dots') as HTMLElement)).toBe(true)
    const status = screen.getByText('Resposta em até 2 dias úteis')
    expect(isInaccessible(status.firstElementChild as HTMLElement)).toBe(true)
  })

  it('mostra o e-mail como link mailto no mesmo contexto', () => {
    render('pt')
    expect(emailLink().getAttribute('href')).toBe(`mailto:${EMAIL}`)
    expect(emailLink().hasAttribute('target')).toBe(false)
  })

  it('LinkedIn e GitHub abrem em nova aba, como botões secundários, com aviso', () => {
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
      expect(link.className).toBe('ui-button ui-button--secondary contact-cta__link')
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    }
  })

  it('a ordem é etiqueta, título, e-mail, copiar, redes e prazo', () => {
    render('pt')
    const order = [
      screen.getByText(/^Contato ·/),
      screen.getByRole('heading', { level: 2 }),
      emailLink(),
      screen.getByRole('button', { name: 'Copiar e-mail' }),
      screen.getByRole('link', { name: /^LinkedIn/ }),
      screen.getByRole('link', { name: /^GitHub/ }),
      screen.getByText('Resposta em até 2 dias úteis'),
    ]
    for (const [index, node] of order.slice(1).entries())
      expect(order[index].compareDocumentPosition(node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})

describe('copiar e-mail na Home', () => {
  it('é o mesmo botão da página de Contato e copia o endereço', async () => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void written.push(text) },
      configurable: true,
    })
    render('pt')
    const button = screen.getByRole('button', { name: 'Copiar e-mail' })
    expect(button.closest('.contact-copy')).toBeTruthy()
    await userEvent.click(button)
    expect(written).toEqual([EMAIL])
    expect(await screen.findByRole('button', { name: 'Copiado ✓' })).toBeTruthy()
  })

  it('sem área de transferência, seleciona o e-mail da Home', async () => {
    render('pt')
    await userEvent.click(screen.getByRole('button', { name: 'Copiar e-mail' }))
    await screen.findByRole('button', { name: 'E-mail selecionado' })
    const selection = window.getSelection() as Selection
    expect(selection.toString()).toBe(EMAIL)
    expect(emailLink().contains(selection.anchorNode)).toBe(true)
  })

  it('sem JavaScript fica escondido', () => {
    document.documentElement.classList.remove('js')
    render('pt')
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('em inglês', () => {
  it('traduz título, botão, redes e prazo', () => {
    render('en')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
      `${en.Home.ContactTitleA} ${en.Home.ContactTitleB}`,
    )
    expect(screen.getByRole('button', { name: 'Copy email' })).toBeTruthy()
    const links = within(screen.getByRole('region')).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      EMAIL,
      'LinkedIn (opens in a new tab)',
      'GitHub (opens in a new tab)',
    ])
    expect(screen.getByText('Reply within 2 business days')).toBeTruthy()
  })
})
