import { act, fireEvent, render as mount, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MotionToggle from '@/components/layout/header/MotionToggle'
import { en, pt } from '@/messages'
import ScrollToTop from './ScrollToTop'

const render = (locale: 'en' | 'pt' = 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ScrollToTop />
      <MotionToggle />
    </NextIntlClientProvider>,
  )

const scrollTo = vi.fn()

const scrollPage = (y: number) => {
  vi.stubGlobal('scrollY', y)
  act(() => {
    fireEvent.scroll(window)
  })
}

const button = (name = 'Voltar ao topo') => screen.getByRole('button', { name })

beforeEach(() => {
  scrollTo.mockClear()
  vi.stubGlobal('scrollTo', scrollTo)
  vi.stubGlobal('scrollY', 0)
})

describe('botão de voltar ao topo', () => {
  it('é um botão que não envia formulário, com nome e dica no idioma da página', () => {
    const { unmount } = render('pt')
    expect(button()).toHaveProperty('type', 'button')
    expect(button().getAttribute('title')).toBe('Voltar ao topo')
    unmount()
    render('en')
    expect(button('Back to top').getAttribute('title')).toBe('Back to top')
  })

  it('a seta em texto é decorativa', () => {
    render()
    expect(button().textContent).toBe('↑')
    expect(button().querySelector('[aria-hidden="true"]')?.textContent).toBe('↑')
  })

  it('no topo da página começa escondido e fora da ordem de foco', () => {
    render()
    expect(button().closest('[data-visible]')?.getAttribute('data-visible')).toBe('false')
    expect(button().tabIndex).toBe(-1)
  })

  it('já rolado ao montar, aparece de cara', () => {
    vi.stubGlobal('scrollY', 900)
    render()
    expect(button().closest('[data-visible]')?.getAttribute('data-visible')).toBe('true')
  })

  it('aparece depois de rolar além de 200 px e some ao voltar', () => {
    render()
    const wrapper = () => button().closest('[data-visible]')?.getAttribute('data-visible')
    scrollPage(200)
    expect(wrapper()).toBe('false')
    scrollPage(201)
    expect(wrapper()).toBe('true')
    expect(button().tabIndex).toBe(0)
    scrollPage(10)
    expect(wrapper()).toBe('false')
    expect(button().tabIndex).toBe(-1)
  })

  it('para de ouvir a rolagem ao sair da página', () => {
    const { unmount } = render()
    const remove = vi.spyOn(window, 'removeEventListener')
    unmount()
    expect(remove.mock.calls.some(([type]) => type === 'scroll')).toBe(true)
    remove.mockRestore()
  })

  it('o clique leva ao topo com rolagem suave', async () => {
    render()
    scrollPage(800)
    await userEvent.click(button())
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('com as animações paradas pelo site, vai direto ao topo', async () => {
    render()
    const pause = screen.getByRole('button', { name: 'Parar animações' })
    await userEvent.click(pause)
    try {
      expect(pause.getAttribute('aria-pressed')).toBe('true')
      scrollPage(800)
      await userEvent.click(button())
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
    } finally {
      await userEvent.click(pause)
    }
  })
})
