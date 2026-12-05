import { afterEach, describe, expect, it, vi } from 'vitest'
import { mediaSource } from './media'

describe('mediaSource', () => {
  it('reaproveita as mesmas funções para a mesma consulta', () => {
    const first = mediaSource('(pointer: fine)')
    const second = mediaSource('(pointer: fine)')
    expect(second.subscribe).toBe(first.subscribe)
    expect(second.snapshot).toBe(first.snapshot)
  })

  it('separa consultas diferentes', () => {
    expect(mediaSource('(pointer: fine)').subscribe).not.toBe(
      mediaSource('(pointer: coarse)').subscribe,
    )
  })
})

type Listener = () => void

const withWindow = (initial: boolean) => {
  const state = { matches: initial, created: 0, active: new Map<object, Map<string, Listener>>() }
  vi.stubGlobal('window', {
    matchMedia: () => {
      state.created += 1
      const handlers = new Map<string, Listener>()
      const media = {
        get matches() {
          return state.matches
        },
        addEventListener: (type: string, listener: Listener) => {
          handlers.set(type, listener)
          state.active.set(media, handlers)
        },
        removeEventListener: (type: string, listener: Listener) => {
          if (handlers.get(type) === listener) handlers.delete(type)
        },
      }
      return media
    },
  })
  const listening = () => [...state.active.values()].flatMap((handlers) => [...handlers.keys()])
  return { state, listening }
}

describe('mediaSource com window', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lê o valor atual a cada snapshot', () => {
    const { state } = withWindow(false)
    const source = mediaSource('(prefers-reduced-motion: reduce)')
    expect(source.snapshot()).toBe(false)
    state.matches = true
    expect(source.snapshot()).toBe(true)
  })

  it('assina o evento change e cancela exatamente essa assinatura', () => {
    const { listening } = withWindow(false)
    const stop = mediaSource('(pointer: coarse)').subscribe(() => {})
    expect(listening()).toEqual(['change'])
    stop()
    expect(listening()).toEqual([])
  })

  it('cada assinatura usa a própria lista de mídia e cancela só a sua', () => {
    const { listening } = withWindow(false)
    const source = mediaSource('(pointer: coarse)')
    const stopFirst = source.subscribe(() => {})
    const stopSecond = source.subscribe(() => {})
    expect(listening()).toEqual(['change', 'change'])
    stopFirst()
    expect(listening()).toEqual(['change'])
    stopSecond()
    expect(listening()).toEqual([])
  })

  it('não toca em window até alguém assinar ou ler', () => {
    vi.unstubAllGlobals()
    expect(() => mediaSource('(hover: none)')).not.toThrow()
  })
})
