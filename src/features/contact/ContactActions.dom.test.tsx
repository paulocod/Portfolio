import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { channels, splitChannels } from '@/lib/content/channels'
import { pt } from '@/messages'
import ContactActions from './ContactActions'

const mount = () => {
  const { email, links } = splitChannels(channels)
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <ContactActions email={email} links={links} emailId="alvo" className="" />
    </NextIntlClientProvider>,
  )
}

describe('eventos do Umami em ContactActions', () => {
  it.each([
    [pt.Contact.Linkedin, 'linkedin'],
    [pt.Contact.Github, 'github'],
  ])('o link %s conta como contact-link da rede %s', (name, rede) => {
    mount()
    const link = screen.getByRole('link', { name: new RegExp(name) })
    expect(link.getAttribute('data-umami-event')).toBe('contact-link')
    expect(link.getAttribute('data-umami-event-rede')).toBe(rede)
  })

  it('o botão de copiar o e-mail conta como contact-email-copy', () => {
    mount()
    const button = screen.getByRole('button', { name: pt.Contact.Copy, hidden: true })
    expect(button.getAttribute('data-umami-event')).toBe('contact-email-copy')
  })
})
