import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import './magnetic.css'
import { MOTION_KEY, SYSTEM_MOTION_QUERY } from './motion'

const FINE = '(pointer: fine)'

const stubMedia = (matching: string[]) => {
  const active = new Set(matching)
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return active.has(query)
    },
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const load = async (matching: string[]) => {
  stubMedia(matching)
  vi.resetModules()
  const { default: MagneticButton } = await import('./MagneticButton')
  const { default: MotionProvider } = await import('./MotionProvider')
  const view = render(
    <MotionProvider>
      <MagneticButton>
        <a href="/pt/contato">Contato</a>
      </MagneticButton>
    </MotionProvider>,
  )
  const link = screen.getByRole('link', { name: 'Contato' })
  const inner = link.parentElement as HTMLElement
  const outer = inner.parentElement as HTMLElement
  outer.getBoundingClientRect = () => ({ left: 100, top: 100, width: 200, height: 48 }) as DOMRect
  return { ...view, link, inner, outer }
}

const move = (x: number, y: number, pointerType = 'mouse') =>
  act(() => {
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType }))
  })

const offsetX = (element: HTMLElement) => {
  const match = /translateX\((-?[\d.]+)px\)/.exec(element.style.transform)
  return match ? Number(match[1]) : 0
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 150))

const SETTLED = { timeout: 3000 }

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(document.documentElement.dataset, 'motion')
})

describe('botão magnético no DOM', () => {
  it('o link continua sendo o link, dentro de dois invólucros inline-block, parado', async () => {
    const { link, inner, outer } = await load([FINE])
    expect(link.getAttribute('href')).toBe('/pt/contato')
    expect(getComputedStyle(outer).display).toBe('inline-block')
    expect(getComputedStyle(inner).display).toBe('inline-block')
    expect(getComputedStyle(inner).willChange).toBe('transform')
    expect(offsetX(inner)).toBe(0)
  })

  it('com mouse dentro do raio, o miolo segue o ponteiro', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    await waitFor(() => expect(offsetX(inner)).toBeGreaterThan(0), SETTLED)
  })

  it('caneta também puxa, e toque não', async () => {
    const { inner } = await load([FINE])
    move(240, 124, 'touch')
    await settle()
    expect(offsetX(inner)).toBe(0)
    move(240, 124, 'pen')
    await waitFor(() => expect(offsetX(inner)).toBeGreaterThan(0), SETTLED)
  })

  it('fora do raio não se move', async () => {
    const { inner } = await load([FINE])
    move(600, 124)
    await settle()
    expect(offsetX(inner)).toBe(0)
  })

  it('ao sair do raio volta ao zero', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    await waitFor(() => expect(offsetX(inner)).toBeGreaterThan(0), SETTLED)
    move(600, 124)
    await waitFor(() => expect(Math.abs(offsetX(inner))).toBeLessThan(0.1), SETTLED)
  })

  it('o ponteiro saindo da janela solta o botão', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    await waitFor(() => expect(offsetX(inner)).toBeGreaterThan(0), SETTLED)
    act(() => {
      document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))
    })
    await waitFor(() => expect(Math.abs(offsetX(inner))).toBeLessThan(0.1), SETTLED)
  })

  it('sem ponteiro fino não se move', async () => {
    const { inner } = await load([])
    move(240, 124)
    await settle()
    expect(offsetX(inner)).toBe(0)
  })

  it('com o sistema pedindo menos movimento não se move', async () => {
    const { inner } = await load([FINE, SYSTEM_MOTION_QUERY])
    move(240, 124)
    await settle()
    expect(offsetX(inner)).toBe(0)
  })

  it('com as animações paradas pelo botão do site não se move', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const { inner } = await load([FINE])
    move(240, 124)
    await settle()
    expect(offsetX(inner)).toBe(0)
  })

  it('ao desmontar para de ouvir o ponteiro', async () => {
    const { inner, unmount } = await load([FINE])
    move(240, 124)
    await waitFor(() => expect(offsetX(inner)).toBeGreaterThan(0), SETTLED)
    unmount()
    await settle()
    const parado = inner.style.transform
    move(250, 124)
    await settle()
    expect(inner.style.transform).toBe(parado)
  })
})
