import { act, fireEvent, render as mount, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MotionToggle from '@/components/layout/header/MotionToggle'
import { en, pt } from '@/messages'
import Cursor from './Cursor'

const pointer = vi.hoisted(() => ({ fine: true }))

const fakeMedia = (query: string) => ({
  matches: query === '(pointer: fine)' ? pointer.fine : false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
})

beforeEach(() => {
  pointer.fine = true
  vi.stubGlobal('matchMedia', fakeMedia)
})

const render = (locale: 'en' | 'pt' = 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <a href="/pt/sobre">Sobre</a>
      <button type="button">Enviar</button>
      <div data-cursor="view">
        <a href="/pt/projetos/caso">Caso</a>
      </div>
      <div data-cursor="outro">Marca desconhecida</div>
      <p>Texto comum</p>
      <MotionToggle />
      <Cursor />
    </NextIntlClientProvider>,
  )

const ring = () => document.querySelector<HTMLElement>('[data-mode]')

const move = (pointerType: string, clientX = 40, clientY = 60) =>
  act(() => {
    fireEvent.pointerMove(window, { pointerType, clientX, clientY })
  })

const hover = (target: Element) =>
  act(() => {
    fireEvent.pointerOver(target)
  })

describe('quando o cursor aparece', () => {
  it('sem ponteiro fino, não há anel', () => {
    pointer.fine = false
    render()
    expect(ring()).toBeNull()
  })

  it('com ponteiro fino, o anel é decorativo, escondido e no modo padrão', () => {
    render()
    const element = ring()
    expect(element?.getAttribute('aria-hidden')).toBe('true')
    expect(element?.dataset.mode).toBe('default')
    expect(element?.dataset.visible).toBe('false')
  })

  it('o rótulo VER vem das mensagens, no idioma da página', () => {
    const { unmount } = render('pt')
    expect(ring()?.textContent).toBe('VER')
    unmount()
    render('en')
    expect(ring()?.textContent).toBe('VIEW')
  })

  it('com as animações paradas pelo site, o anel some', async () => {
    render()
    const pause = screen.getByRole('button', { name: 'Parar animações' })
    await userEvent.click(pause)
    try {
      expect(ring()).toBeNull()
    } finally {
      await userEvent.click(pause)
    }
    expect(ring()).not.toBeNull()
  })
})

describe('movimento', () => {
  it('o mouse leva o anel até o ponteiro e o mostra', () => {
    render()
    move('mouse', 40, 60)
    expect(ring()?.style.transform).toBe('translate3d(40px, 60px, 0px)')
    expect(ring()?.dataset.visible).toBe('true')
  })

  it('a caneta também move o anel', () => {
    render()
    move('pen', 5, 7)
    expect(ring()?.style.transform).toBe('translate3d(5px, 7px, 0px)')
  })

  it('o toque não move nem mostra o anel', () => {
    render()
    move('touch', 5, 7)
    expect(ring()?.style.transform).toBe('')
    expect(ring()?.dataset.visible).toBe('false')
  })

  it('sair da janela esconde o anel', () => {
    render()
    move('mouse')
    act(() => {
      fireEvent.pointerLeave(document.documentElement)
    })
    expect(ring()?.dataset.visible).toBe('false')
  })
})

describe('modo sobre o que está embaixo', () => {
  it('link e botão crescem como link', () => {
    render()
    hover(screen.getByRole('link', { name: 'Sobre' }))
    expect(ring()?.dataset.mode).toBe('link')
    hover(screen.getByRole('button', { name: 'Enviar' }))
    expect(ring()?.dataset.mode).toBe('link')
  })

  it('a marca vence o link comum: o card com um link dentro continua view', () => {
    render()
    hover(screen.getByRole('link', { name: 'Caso' }))
    expect(ring()?.dataset.mode).toBe('view')
  })

  it('texto comum e marca desconhecida voltam ao padrão', () => {
    render()
    hover(screen.getByRole('link', { name: 'Sobre' }))
    hover(screen.getByText('Texto comum'))
    expect(ring()?.dataset.mode).toBe('default')
    hover(screen.getByText('Marca desconhecida'))
    expect(ring()?.dataset.mode).toBe('default')
  })
})
