import { act, fireEvent, isInaccessible, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MOTION_KEY } from '@/lib/motion/motionState'
import { pt } from '@/messages'
import AboutLayers from './AboutLayers'
import AboutPage from './AboutPage'
import AboutPhoto from './AboutPhoto'

let frames: Map<number, FrameRequestCallback>
let nextFrame: number
const cancelled: number[] = []

let clock = 0

const flush = () =>
  act(() => {
    const pending = [...frames.values()]
    frames.clear()
    clock += 16
    for (const callback of pending) callback(clock)
  })

const settle = () => {
  for (let guard = 0; frames.size > 0 && guard < 600; guard++) flush()
}

const pointer = (fine: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: fine && query === '(pointer: fine)',
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }))

const scrollTo = (y: number) =>
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true, writable: true })

const motion = (choice: 'reduced' | 'full') =>
  act(() => {
    localStorage.setItem(MOTION_KEY, choice)
    window.dispatchEvent(new StorageEvent('storage', { key: MOTION_KEY }))
  })

const box = (element: Element, top: number, height: number) => {
  ;(element as HTMLElement).getBoundingClientRect = () =>
    ({ top, bottom: top + height, height }) as DOMRect
}

const mount = () => {
  const view = render(
    <section data-about-hero aria-label="Cabeçalho">
      <AboutLayers>
        <AboutPhoto
          photo={{ src: '/sobre.jpg', width: 680, height: 600 }}
          alt="Retrato"
          placeholder="sua foto aqui"
        />
      </AboutLayers>
    </section>,
  )
  const hero = screen.getByRole('region', { name: 'Cabeçalho' })
  const layers = hero.firstElementChild as HTMLElement
  box(hero, 0, 500)
  box(layers, 100, 300)
  return { ...view, hero, layers }
}

const moves = (layers: HTMLElement) =>
  [...layers.children].map((plane) => (plane as HTMLElement).style.transform)

const at = (x: number, y: number) => [
  `translate3d(${x * 0.1}px, ${y * 0.1}px, 0px)`,
  `translate3d(${x * 0.25}px, ${y * 0.25}px, 0px)`,
  `translate3d(${x * 0.4}px, ${y * 0.4}px, 0px)`,
]

beforeEach(() => {
  frames = new Map()
  nextFrame = 0
  clock = 0
  cancelled.length = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame += 1
    frames.set(nextFrame, callback)
    return nextFrame
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    cancelled.push(id)
    frames.delete(id)
  })
  pointer(true)
  scrollTo(0)
})

afterEach(() => {
  scrollTo(0)
})

describe('planos 2.5D do cabeçalho do Sobre no DOM', () => {
  it('três planos, na ordem grade, formas e foto, cada um com o seu fator; só a foto é lida', () => {
    const { layers } = mount()
    const planes = [...layers.children] as HTMLElement[]
    expect(planes.map((plane) => plane.style.getPropertyValue('--plane-factor'))).toEqual([
      '0.1',
      '0.25',
      '0.4',
    ])
    expect(isInaccessible(planes[0])).toBe(true)
    expect(isInaccessible(planes[1])).toBe(true)
    expect(isInaccessible(planes[2])).toBe(false)
    expect(planes[2].querySelector('img')?.getAttribute('alt')).toBe('Retrato')
    expect(layers.hasAttribute('tabindex')).toBe(false)
  })

  it('ao montar, com movimento permitido, já grava os planos no centro e os promove', () => {
    const { layers } = mount()
    expect(moves(layers)).toEqual(at(0, 0))
    for (const plane of layers.children)
      expect((plane as HTMLElement).style.willChange).toBe('transform')
  })

  it('com ponteiro fino, o ponteiro desloca os planos para o alvo, de -1 a 1', () => {
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 192 })
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 192 })
    expect(frames.size).toBe(1)
    expect(moves(layers)).toEqual(at(0, 0))
    settle()
    expect(moves(layers)).toEqual(at(100, -50))
  })

  it('o movimento é suave: no primeiro quadro o plano anda só parte do caminho, sem saltar para o alvo', () => {
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 384 })
    flush()
    const [, , photo] = [...layers.children] as HTMLElement[]
    const x = Number.parseFloat(photo.style.transform.replace('translate3d(', ''))
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(40)
    flush()
    const next = Number.parseFloat(photo.style.transform.replace('translate3d(', ''))
    expect(next).toBeGreaterThan(x)
    expect(next).toBeLessThan(40)
  })

  it('quando os planos chegam ao alvo, o laço de quadros para', () => {
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 384 })
    settle()
    expect(frames.size).toBe(0)
    expect(moves(layers)).toEqual(at(100, 0))
  })

  it('a rolagem soma ao vertical o quanto do cabeçalho já passou, sem ir além de 1', () => {
    const { layers } = mount()
    scrollTo(250)
    fireEvent.scroll(window)
    settle()
    expect(moves(layers)).toEqual(at(0, 50))
    fireEvent.pointerMove(window, { clientX: 0, clientY: 768 })
    settle()
    expect(moves(layers)).toEqual(at(-100, 100))
  })

  it('ao redimensionar, recalcula', () => {
    const { layers } = mount()
    scrollTo(500)
    fireEvent(window, new Event('resize'))
    settle()
    expect(moves(layers)).toEqual(at(0, 100))
  })

  it('com ponteiro grosso, o ponteiro não mexe nos planos, mas a rolagem sim', () => {
    pointer(false)
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 768 })
    expect(frames.size).toBe(0)
    scrollTo(125)
    fireEvent.scroll(window)
    settle()
    expect(moves(layers)).toEqual(at(0, 25))
  })

  it('com os planos fora da janela, não grava nada', () => {
    const { layers } = mount()
    box(layers, 900, 300)
    scrollTo(250)
    fireEvent.scroll(window)
    settle()
    expect(moves(layers)).toEqual(at(0, 0))
    box(layers, -400, 300)
    fireEvent.scroll(window)
    settle()
    expect(moves(layers)).toEqual(at(0, 0))
  })

  it('com movimento reduzido, os planos ficam parados, sem promoção, e o transform sai', () => {
    const { layers } = mount()
    try {
      motion('reduced')
      expect(moves(layers)).toEqual(['', '', ''])
      for (const plane of layers.children) expect((plane as HTMLElement).style.willChange).toBe('')
      fireEvent.pointerMove(window, { clientX: 1024, clientY: 768 })
      scrollTo(250)
      fireEvent.scroll(window)
      expect(frames.size).toBe(0)
      expect(moves(layers)).toEqual(['', '', ''])
    } finally {
      motion('full')
    }
    settle()
    expect(moves(layers)).toEqual(at(0, 50))
  })

  it('ouve ponteiro e rolagem sem bloquear', () => {
    const listen = vi.spyOn(window, 'addEventListener')
    mount()
    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    expect(listen).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: true })
    listen.mockRestore()
  })

  it('ao sair, cancela o quadro pendente, para de ouvir e apaga o transform e a promoção', () => {
    const { layers, unmount } = mount()
    fireEvent.scroll(window)
    const [pending] = frames.keys()
    unmount()
    expect(cancelled).toEqual([pending])
    expect(moves(layers)).toEqual(['', '', ''])
    for (const plane of layers.children) expect((plane as HTMLElement).style.willChange).toBe('')
    fireEvent.scroll(window)
    fireEvent(window, new Event('resize'))
    fireEvent.pointerMove(window, { clientX: 10, clientY: 10 })
    expect(frames.size).toBe(0)
  })

  it('na página Sobre, o alcance da rolagem é a altura do cabeçalho', () => {
    render(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <AboutPage />
      </NextIntlClientProvider>,
    )
    const hero = screen.getByRole('region', { name: 'Sobre mim' })
    const layers = hero.querySelector('[data-about-layers]') as HTMLElement
    box(hero, 0, 400)
    box(layers, 100, 300)
    scrollTo(100)
    fireEvent.scroll(window)
    settle()
    expect(moves(layers)).toEqual(at(0, 25))
  })
})
