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

const withWindow = (matches: boolean) => {
  const listeners = new Set<() => void>()
  const media = {
    matches,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }
  vi.stubGlobal('window', { matchMedia: () => media })
  return { listeners, media }
}

describe('mediaSource com window', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lê o valor atual a cada snapshot', () => {
    const { media } = withWindow(false)
    const source = mediaSource('(prefers-reduced-motion: reduce)')
    expect(source.snapshot()).toBe(false)
    media.matches = true
    expect(source.snapshot()).toBe(true)
  })

  it('assina a mudança e cancela a assinatura', () => {
    const { listeners } = withWindow(false)
    const stop = mediaSource('(pointer: coarse)').subscribe(() => {})
    expect(listeners.size).toBe(1)
    stop()
    expect(listeners.size).toBe(0)
  })

  it('não toca em window até alguém assinar ou ler', () => {
    vi.unstubAllGlobals()
    expect(() => mediaSource('(hover: none)')).not.toThrow()
  })
})
