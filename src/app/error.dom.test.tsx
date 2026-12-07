import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import LocaleError from './[locale]/error'

const mount = (locale: 'en' | 'pt') => {
  const retry = vi.fn()
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <LocaleError error={new Error('segredo interno')} retry={retry} />
    </NextIntlClientProvider>,
  )
  return retry
}

describe.each(['pt', 'en'] as const)('error.tsx em %s', (locale) => {
  const copy = (locale === 'pt' ? pt : en).Error

  it('mostra a mensagem genérica num h1 só, dentro da seção que ela nomeia', () => {
    mount(locale)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(copy.Heading)
    expect(
      screen
        .getByRole('region', { name: copy.Heading })
        .contains(screen.getByRole('heading', { level: 1 })),
    ).toBe(true)
    screen.getByText(copy.Eyebrow)
    screen.getByText(copy.Description)
  })

  it('tentar de novo chama o retry uma vez', async () => {
    const retry = mount(locale)
    await userEvent.click(screen.getByRole('button', { name: copy.Retry }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it('volta para a Home do idioma', () => {
    mount(locale)
    expect(screen.getByRole('link', { name: copy.Home }).getAttribute('href')).toBe(`/${locale}`)
  })

  it('não mostra a mensagem do erro', () => {
    mount(locale)
    expect(document.body.textContent).not.toContain('segredo interno')
  })
})
