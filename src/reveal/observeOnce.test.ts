import { describe, expect, it, vi } from 'vitest'
import { observeOnce } from './observeOnce'

type Callback = (entries: { isIntersecting: boolean }[]) => void

const fakeObserver = () => {
  const state = {
    callback: null as Callback | null,
    options: null as unknown,
    observed: [] as unknown[],
    disconnected: 0,
  }
  class Fake {
    constructor(callback: Callback, options: unknown) {
      state.callback = callback
      state.options = options
    }
    observe(element: unknown) {
      state.observed.push(element)
    }
    disconnect() {
      state.disconnected += 1
    }
  }
  return { Fake, state }
}

describe('observeOnce', () => {
  const element = { id: 'alvo' } as unknown as Element

  it('observa o elemento com 15% de folga embaixo', () => {
    const { Fake, state } = fakeObserver()
    observeOnce(element, () => {}, Fake as unknown as typeof IntersectionObserver)
    expect(state.observed).toEqual([element])
    expect(state.options).toEqual({ rootMargin: '0px 0px -15% 0px' })
  })

  it('ignora registros que não estão na tela', () => {
    const { Fake, state } = fakeObserver()
    const onEnter = vi.fn()
    observeOnce(element, onEnter, Fake as unknown as typeof IntersectionObserver)
    state.callback?.([{ isIntersecting: false }])
    expect(onEnter).not.toHaveBeenCalled()
    expect(state.disconnected).toBe(0)
  })

  it('ao entrar na tela avisa uma vez e para de observar', () => {
    const { Fake, state } = fakeObserver()
    const onEnter = vi.fn()
    observeOnce(element, onEnter, Fake as unknown as typeof IntersectionObserver)
    state.callback?.([{ isIntersecting: true }])
    expect(onEnter).toHaveBeenCalledTimes(1)
    expect(state.disconnected).toBe(1)
  })

  it('a limpeza também desconecta, para o componente desmontar sem vazar', () => {
    const { Fake, state } = fakeObserver()
    const stop = observeOnce(element, () => {}, Fake as unknown as typeof IntersectionObserver)
    stop()
    expect(state.disconnected).toBe(1)
  })

  it('sem IntersectionObserver o conteúdo aparece na hora, em vez de ficar preso', () => {
    const onEnter = vi.fn()
    const stop = observeOnce(element, onEnter, undefined)
    expect(onEnter).toHaveBeenCalledTimes(1)
    expect(() => stop()).not.toThrow()
  })
})
