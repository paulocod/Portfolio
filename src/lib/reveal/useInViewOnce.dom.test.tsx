import { act, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useInViewOnce } from './useInViewOnce'

type Callback = (entries: { isIntersecting: boolean }[]) => void

class RecordingObserver {
  static instances: RecordingObserver[] = []
  observed: Element[] = []
  disconnected = false
  readonly callback: Callback
  readonly options: { rootMargin?: string }

  constructor(callback: Callback, options: { rootMargin?: string }) {
    this.callback = callback
    this.options = options
    RecordingObserver.instances.push(this)
  }

  observe(element: Element) {
    this.observed.push(element)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  takeRecords() {
    return []
  }
}

const Card = ({ enabled = true }: { enabled?: boolean }) => {
  const ref = useRef<HTMLElement>(null)
  const seen = useInViewOnce(ref, enabled)
  return (
    <article ref={ref} aria-label="Cartão">
      {seen ? 'visto' : 'esperando'}
    </article>
  )
}

const card = () => screen.getByRole('article', { name: 'Cartão' })

const enter = (observer: RecordingObserver, entries: { isIntersecting: boolean }[]) =>
  act(() => observer.callback(entries))

beforeEach(() => {
  RecordingObserver.instances = []
  vi.stubGlobal('IntersectionObserver', RecordingObserver)
})

describe('useInViewOnce no DOM', () => {
  it('observa o próprio elemento com 15% de folga embaixo e começa esperando', () => {
    render(<Card />)
    const [observer] = RecordingObserver.instances
    expect(RecordingObserver.instances).toHaveLength(1)
    expect(observer.observed).toEqual([card()])
    expect(observer.options.rootMargin).toBe('0px 0px -15% 0px')
    expect(card().textContent).toBe('esperando')
  })

  it('registros fora da tela não revelam', () => {
    render(<Card />)
    enter(RecordingObserver.instances[0], [{ isIntersecting: false }])
    expect(card().textContent).toBe('esperando')
    expect(RecordingObserver.instances[0].disconnected).toBe(false)
  })

  it('ao entrar na tela revela uma vez, para de observar e não volta a observar', () => {
    render(<Card />)
    const [observer] = RecordingObserver.instances
    enter(observer, [{ isIntersecting: false }, { isIntersecting: true }])
    expect(card().textContent).toBe('visto')
    expect(observer.disconnected).toBe(true)
    expect(RecordingObserver.instances).toHaveLength(1)
  })

  it('desligado não observa, e passa a observar quando liga', () => {
    const { rerender } = render(<Card enabled={false} />)
    expect(RecordingObserver.instances).toHaveLength(0)
    expect(card().textContent).toBe('esperando')
    rerender(<Card enabled />)
    expect(RecordingObserver.instances).toHaveLength(1)
  })

  it('desmontar antes de entrar na tela desconecta, sem vazar', () => {
    const { unmount } = render(<Card />)
    unmount()
    expect(RecordingObserver.instances[0].disconnected).toBe(true)
  })

  it('em navegador sem IntersectionObserver o conteúdo aparece na hora, em vez de ficar preso', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    Reflect.deleteProperty(globalThis, 'IntersectionObserver')
    render(<Card />)
    expect(card().textContent).toBe('visto')
  })
})
