import { fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Locale } from '@/lib/i18n/routing'
import { en, pt } from '@/messages'
import { LanguageSwitch } from './LanguageSwitch'

vi.mock('@/lib/i18n/switchLocale', async (original) => {
  const real = await original<typeof import('@/lib/i18n/switchLocale')>()
  return {
    ...real,
    switchLocalePath: (...args: Parameters<typeof real.switchLocalePath>) =>
      args.length > 2
        ? `#destino=${real.switchLocalePath(...args)}`
        : real.switchLocalePath(...args),
  }
})

const mount = (locale: Locale, pathname: string) =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <LanguageSwitch locale={locale} pathname={pathname} />
    </NextIntlClientProvider>,
  )

const link = (group: string, name: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('link', { name })

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('seletor de idioma', () => {
  it('o clique troca o idioma pela URL real do navegador, mantendo a query e o hash', () => {
    window.history.replaceState(null, '', '/pt/projetos/caso?tag=api&page=2#topo')
    mount('pt', '/pt/outra')
    expect(fireEvent.click(link('Idioma', 'EN, English'))).toBe(false)
    expect(window.location.hash).toBe('#destino=/en/projetos/caso?tag=api&page=2#topo')
  })

  it('em inglês, o clique em PT leva para a mesma página em português', () => {
    window.history.replaceState(null, '', '/en/sobre?x=1')
    mount('en', '/en/sobre')
    fireEvent.click(link('Language', 'PT, Português'))
    expect(window.location.hash).toBe('#destino=/pt/sobre?x=1')
  })

  it('o clique no idioma atual não navega', () => {
    window.history.replaceState(null, '', '/pt/sobre')
    mount('pt', '/pt/sobre')
    expect(fireEvent.click(link('Idioma', 'PT, Português'))).toBe(false)
    expect(window.location.href).toBe(`${window.location.origin}/pt/sobre`)
  })

  it('com tecla modificadora ou botão do meio, o navegador segue o link sem a página navegar', () => {
    window.history.replaceState(null, '', '/pt/sobre')
    mount('pt', '/pt/sobre')
    const english = link('Idioma', 'EN, English')
    for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])
      expect(fireEvent.click(english, { [modifier]: true }), modifier).toBe(true)
    expect(fireEvent.click(english, { button: 1 })).toBe(true)
    expect(window.location.hash).toBe('')
  })

  it('o href de cada idioma vem do caminho da rota', () => {
    mount('pt', '/pt/experiencia')
    expect(link('Idioma', 'EN, English').getAttribute('href')).toBe('/en/experiencia')
    expect(link('Idioma', 'PT, Português').getAttribute('href')).toBe('/pt/experiencia')
  })
})
