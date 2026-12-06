import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import ThemeProvider from '@/lib/theme/ThemeProvider'
import { THEME_KEY } from '@/lib/theme/theme'
import { en, pt } from '@/messages'
import ThemeToggle from './ThemeToggle'

const setup = (locale: 'en' | 'pt') =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    </NextIntlClientProvider>,
  )

describe('ThemeToggle no DOM', () => {
  it('é um botão que não envia formulário, com rótulo no idioma da página', () => {
    const { unmount } = setup('en')
    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveProperty('type', 'button')
    unmount()
    setup('pt')
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toBeTruthy()
  })

  it('é o botão de ícone marcado como botão de tema, com o ícone decorativo', () => {
    setup('pt')
    const button = screen.getByRole('button', { name: 'Tema escuro' })
    expect(button.getAttribute('data-toggle')).toBe('theme')
    expect(button.getAttribute('title')).toBe('Tema escuro')
    expect(button.querySelector('svg')?.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('o clique inverte o aria-pressed, grava no documento e guarda a escolha', async () => {
    setup('pt')
    const button = screen.getByRole('button', { name: 'Tema escuro' })
    const wasDark = button.getAttribute('aria-pressed') === 'true'
    await userEvent.click(button)
    expect(button.getAttribute('aria-pressed')).toBe(String(!wasDark))
    const expected = wasDark ? 'light' : 'dark'
    expect(document.documentElement.dataset.theme).toBe(expected)
    expect(localStorage.getItem(THEME_KEY)).toBe(expected)
  })

  it('dois cliques voltam ao tema de partida', async () => {
    setup('pt')
    const button = screen.getByRole('button', { name: 'Tema escuro' })
    const start = button.getAttribute('aria-pressed')
    await userEvent.click(button)
    await userEvent.click(button)
    expect(button.getAttribute('aria-pressed')).toBe(start)
  })
})
