import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { pt } from '../../messages'
import ContactPage from './ContactPage'

vi.mock('../../components/copy-email/CopyEmail', () => ({
  default: ({ targetId, email }: { targetId: string; email: string }) => (
    <span data-copy-target={targetId} data-copy-email={email} />
  ),
}))

describe('copiar e-mail no HTML renderizado', () => {
  const html = renderToString(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <ContactPage />
    </NextIntlClientProvider>,
  )

  it('o alvo da seleção é o id do e-mail em destaque, e o texto copiado é o endereço', () => {
    const target = /data-copy-target="([^"]*)"/.exec(html)?.[1]
    expect(target).toBeTruthy()
    const span = new RegExp(`<span id="${target}">([\\s\\S]*?)</span>`).exec(html)?.[1] ?? ''
    expect(span.replace(/<wbr\/>/g, '')).toBe('paulo.campos.dev@gmail.com')
    expect(/data-copy-email="([^"]*)"/.exec(html)?.[1]).toBe('paulo.campos.dev@gmail.com')
  })
})
