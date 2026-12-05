import { act, fireEvent, isInaccessible, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MOTION_KEY } from '@/lib/motion/motion'
import { pt } from '@/messages'
import AboutLayers from './AboutLayers'
import AboutPage from './AboutPage'
import AboutPhoto from './AboutPhoto'

let frames: Map<number, FrameRequestCallback>
let nextFrame: number
const cancelled: number[] = []

const flush = () =>
  act(() => {
    const pending = [...frames.values()]
    frames.clear()
    for (const callback of pending) callback(0)
  })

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
    <section className="about-hero" aria-label="Cabeçalho">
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

const shift = (layers: HTMLElement) => [
  layers.style.getPropertyValue('--layer-x'),
  layers.style.getPropertyValue('--layer-y'),
]

beforeEach(() => {
  frames = new Map()
  nextFrame = 0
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
    expect(layers.className).toBe('about-layers')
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

  it('ao montar, com movimento permitido, já grava os planos no centro', () => {
    const { layers } = mount()
    expect(shift(layers)).toEqual(['0', '0'])
  })

  it('com ponteiro fino, o ponteiro desloca os planos no quadro seguinte, de -1 a 1', () => {
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 192 })
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 192 })
    expect(frames.size).toBe(1)
    expect(shift(layers)).toEqual(['0', '0'])
    flush()
    expect(shift(layers)).toEqual(['1', '-0.5'])
  })

  it('a rolagem soma ao vertical o quanto do cabeçalho já passou, sem ir além de 1', () => {
    const { layers } = mount()
    scrollTo(250)
    fireEvent.scroll(window)
    flush()
    expect(shift(layers)).toEqual(['0', '0.5'])
    fireEvent.pointerMove(window, { clientX: 0, clientY: 768 })
    flush()
    expect(shift(layers)).toEqual(['-1', '1'])
  })

  it('ao redimensionar, recalcula', () => {
    const { layers } = mount()
    scrollTo(500)
    fireEvent(window, new Event('resize'))
    flush()
    expect(shift(layers)).toEqual(['0', '1'])
  })

  it('com ponteiro grosso, o ponteiro não mexe nos planos, mas a rolagem sim', () => {
    pointer(false)
    const { layers } = mount()
    fireEvent.pointerMove(window, { clientX: 1024, clientY: 768 })
    expect(frames.size).toBe(0)
    scrollTo(125)
    fireEvent.scroll(window)
    flush()
    expect(shift(layers)).toEqual(['0', '0.25'])
  })

  it('com os planos fora da janela, não grava nada', () => {
    const { layers } = mount()
    box(layers, 900, 300)
    scrollTo(250)
    fireEvent.scroll(window)
    flush()
    expect(shift(layers)).toEqual(['0', '0'])
    box(layers, -400, 300)
    fireEvent.scroll(window)
    flush()
    expect(shift(layers)).toEqual(['0', '0'])
  })

  it('com movimento reduzido, os planos ficam parados e as variáveis saem', () => {
    const { layers } = mount()
    try {
      motion('reduced')
      expect(shift(layers)).toEqual(['', ''])
      fireEvent.pointerMove(window, { clientX: 1024, clientY: 768 })
      scrollTo(250)
      fireEvent.scroll(window)
      expect(frames.size).toBe(0)
      expect(shift(layers)).toEqual(['', ''])
    } finally {
      motion('full')
    }
    expect(shift(layers)).toEqual(['0', '0.5'])
  })

  it('ouve ponteiro e rolagem sem bloquear', () => {
    const listen = vi.spyOn(window, 'addEventListener')
    mount()
    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    expect(listen).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: true })
    listen.mockRestore()
  })

  it('ao sair, cancela o quadro pendente, para de ouvir e apaga as variáveis', () => {
    const { layers, unmount } = mount()
    fireEvent.scroll(window)
    const [pending] = frames.keys()
    unmount()
    expect(cancelled).toEqual([pending])
    expect(shift(layers)).toEqual(['', ''])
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
    const layers = hero.querySelector('.about-layers') as HTMLElement
    box(hero, 0, 400)
    box(layers, 100, 300)
    scrollTo(100)
    fireEvent.scroll(window)
    flush()
    expect(shift(layers)).toEqual(['0', '0.25'])
  })
})
