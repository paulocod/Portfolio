import { act, render, screen } from '@testing-library/react'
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
  const view = render(
    <MagneticButton>
      <a href="/pt/contato">Contato</a>
    </MagneticButton>,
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
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBeUndefined()
  })

  it('com mouse dentro do raio, o miolo segue o ponteiro em 300 ms com desaceleração', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    expect(inner.style.transform).toBe('translate3d(12px, 0px, 0px)')
    expect(inner.dataset.phase).toBe('follow')
    expect(getComputedStyle(inner).transition).toBe(
      'transform 0.3s cubic-bezier(0.215, 0.61, 0.355, 1)',
    )
  })

  it('caneta também puxa, e toque não', async () => {
    const { inner } = await load([FINE])
    move(240, 124, 'touch')
    expect(inner.style.transform).toBe('')
    move(240, 124, 'pen')
    expect(inner.style.transform).toBe('translate3d(12px, 0px, 0px)')
  })

  it('fora do raio não se move', async () => {
    const { inner } = await load([FINE])
    move(600, 124)
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBeUndefined()
  })

  it('ao sair do raio volta ao zero em 400 ms, com sobra elástica', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    move(600, 124)
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBe('release')
    expect(getComputedStyle(inner).transition).toBe(
      'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
    )
  })

  it('o ponteiro saindo da janela solta o botão', async () => {
    const { inner } = await load([FINE])
    move(240, 124)
    act(() => {
      document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))
    })
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBe('release')
  })

  it('sem ponteiro fino não se move', async () => {
    const { inner } = await load([])
    move(240, 124)
    expect(inner.style.transform).toBe('')
  })

  it('com o sistema pedindo menos movimento não se move', async () => {
    const { inner } = await load([FINE, SYSTEM_MOTION_QUERY])
    move(240, 124)
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBeUndefined()
  })

  it('com as animações paradas pelo botão do site não se move', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const { inner } = await load([FINE])
    move(240, 124)
    expect(inner.style.transform).toBe('')
  })

  it('ao desmontar volta ao zero e para de ouvir o ponteiro', async () => {
    const { inner, unmount } = await load([FINE])
    move(240, 124)
    unmount()
    expect(inner.style.transform).toBe('')
    expect(inner.dataset.phase).toBeUndefined()
    move(250, 124)
    expect(inner.style.transform).toBe('')
  })
})
