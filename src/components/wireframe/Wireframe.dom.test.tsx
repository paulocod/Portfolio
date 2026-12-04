import { act, fireEvent, isInaccessible, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SYSTEM_MOTION_QUERY } from '@/lib/motion/motion'
import {
  advanceAngle,
  edgesPath,
  HOVER_DEG_PER_S,
  IDLE_DEG_PER_S,
  STATIC_ANGLE,
  stepSpeed,
} from './wireframe'

type Media = {
  matches: boolean
  media: string
  listeners: Set<() => void>
  addEventListener: (type: string, listener: () => void) => void
  removeEventListener: (type: string, listener: () => void) => void
  addListener: () => void
  removeListener: () => void
  dispatchEvent: () => boolean
  onchange: null
}

let reduced: Media
let frames: Map<number, FrameRequestCallback>
let nextFrame: number
let observers: {
  callback: IntersectionObserverCallback
  targets: Element[]
  disconnected: boolean
}[]

const makeMedia = (query: string, matches: boolean): Media => {
  const created: Media = {
    matches,
    media: query,
    listeners: new Set(),
    addEventListener: (_type, listener) => created.listeners.add(listener),
    removeEventListener: (_type, listener) => created.listeners.delete(listener),
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
    onchange: null,
  }
  return created
}

class FakeObserver {
  entry: (typeof observers)[number]
  constructor(callback: IntersectionObserverCallback) {
    this.entry = { callback, targets: [], disconnected: false }
    observers.push(this.entry)
  }
  observe(target: Element) {
    this.entry.targets.push(target)
  }
  unobserve() {}
  disconnect() {
    this.entry.disconnected = true
  }
  takeRecords() {
    return []
  }
}

const setup = (reduce = false) => {
  reduced = makeMedia(SYSTEM_MOTION_QUERY, reduce)
  vi.stubGlobal('matchMedia', (query: string) =>
    query === SYSTEM_MOTION_QUERY ? reduced : makeMedia(query, false),
  )
}

const mount = async (wrapper?: 'project-card' | 'post-card__link' | 'post-feature__link') => {
  const Wireframe = (await import('./Wireframe')).default
  const view = render(
    wrapper ? (
      <a href="/pt/projetos/caso" className={wrapper}>
        Caso
        <Wireframe />
      </a>
    ) : (
      <Wireframe />
    ),
  )
  const svg = view.container.querySelector('svg')
  const path = svg?.querySelector('path')
  if (!svg || !path) throw new Error('wireframe ausente')
  return { ...view, svg, path, card: view.container.querySelector('a') }
}

const intersect = (isIntersecting: boolean) =>
  act(() => {
    const entry = observers.at(-1)
    if (!entry) throw new Error('sem observer')
    entry.callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver)
  })

const runFrame = (now: number) =>
  act(() => {
    const pending = [...frames.values()]
    frames.clear()
    for (const callback of pending) callback(now)
  })

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  frames = new Map()
  nextFrame = 0
  observers = []
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame += 1
    frames.set(nextFrame, callback)
    return nextFrame
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames.delete(id)
  })
  setup()
})

const idleAfter = (seconds: number) => {
  const speed = stepSpeed(IDLE_DEG_PER_S, IDLE_DEG_PER_S, seconds)
  return edgesPath(advanceAngle(STATIC_ANGLE, speed, seconds))
}

describe('wireframe parado', () => {
  it('já vem desenhado no ângulo fixo, decorativo e fora da ordem de Tab', async () => {
    const { svg, path } = await mount()
    expect(path.getAttribute('d')).toBe(edgesPath(STATIC_ANGLE))
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(isInaccessible(svg)).toBe(true)
    expect(svg.getAttribute('focusable')).toBe('false')
    expect(svg.getAttribute('tabindex')).toBe('-1')
    expect(svg.getAttribute('viewBox')).toBe('0 0 96 96')
    expect(svg.querySelector('title')).toBeNull()
  })

  it('desenha só as arestas, na cor do texto, com traço que não escala', async () => {
    document.documentElement.style.setProperty('--text', 'rgb(1, 2, 3)')
    const { svg, path } = await mount()
    const line = getComputedStyle(path)
    expect(line.fill).toBe('none')
    expect(line.stroke).toBe('currentcolor')
    expect(line.strokeWidth).toBe('2px')
    expect(line.getPropertyValue('vector-effect')).toBe('non-scaling-stroke')
    expect(getComputedStyle(svg).color).toBe('rgb(1, 2, 3)')
    document.documentElement.style.removeProperty('--text')
    expect(getComputedStyle(svg).flex).toMatch(/^none|0 0 auto$/)
  })
})

describe('animação', () => {
  it('com movimento reduzido não observa a janela nem pede quadros', async () => {
    setup(true)
    const { path } = await mount()
    expect(observers).toHaveLength(0)
    expect(frames.size).toBe(0)
    expect(path.getAttribute('d')).toBe(edgesPath(STATIC_ANGLE))
  })

  it('observa o próprio svg e só gira enquanto está na janela', async () => {
    const { svg, path } = await mount()
    expect(observers[0]?.targets).toEqual([svg])
    expect(frames.size).toBe(0)
    intersect(true)
    expect(frames.size).toBe(1)
    runFrame(1000)
    expect(path.getAttribute('d')).toBe(edgesPath(STATIC_ANGLE))
    runFrame(1050)
    expect(path.getAttribute('d')).toBe(idleAfter(0.05))
    intersect(false)
    expect(frames.size).toBe(0)
  })

  it('entrar de novo na janela não duplica os quadros', async () => {
    await mount()
    intersect(true)
    intersect(true)
    expect(frames.size).toBe(1)
  })

  it('limita o tempo de um quadro, para voltar de uma aba parada sem salto', async () => {
    const { path } = await mount()
    intersect(true)
    runFrame(1000)
    runFrame(9000)
    expect(path.getAttribute('d')).toBe(idleAfter(0.1))
  })

  it('ao sair e voltar à janela, o tempo recomeça sem salto', async () => {
    const { path } = await mount()
    intersect(true)
    runFrame(1000)
    runFrame(1050)
    const before = path.getAttribute('d')
    intersect(false)
    intersect(true)
    runFrame(5000)
    expect(path.getAttribute('d')).toBe(before)
  })

  it.each(['project-card', 'post-card__link', 'post-feature__link'] as const)(
    'acelera com o ponteiro no card .%s e volta ao soltar',
    async (wrapper) => {
      const { svg, path, card } = await mount(wrapper)
      if (!card) throw new Error('card ausente')
      expect(observers[0]?.targets).toEqual([svg])
      intersect(true)
      runFrame(1000)
      fireEvent.pointerEnter(card)
      runFrame(1100)
      const fast = stepSpeed(IDLE_DEG_PER_S, HOVER_DEG_PER_S, 0.1)
      const angle = advanceAngle(STATIC_ANGLE, fast, 0.1)
      expect(path.getAttribute('d')).toBe(edgesPath(angle))
      fireEvent.pointerLeave(card)
      runFrame(1200)
      const slower = stepSpeed(fast, IDLE_DEG_PER_S, 0.1)
      expect(path.getAttribute('d')).toBe(edgesPath(advanceAngle(angle, slower, 0.1)))
    },
  )

  it('acelera com o foco no card e volta ao perder o foco', async () => {
    const { path, card } = await mount('project-card')
    if (!card) throw new Error('card ausente')
    intersect(true)
    runFrame(1000)
    fireEvent.focusIn(card)
    runFrame(1100)
    const fast = stepSpeed(IDLE_DEG_PER_S, HOVER_DEG_PER_S, 0.1)
    const angle = advanceAngle(STATIC_ANGLE, fast, 0.1)
    expect(path.getAttribute('d')).toBe(edgesPath(angle))
    fireEvent.focusOut(card)
    runFrame(1200)
    expect(path.getAttribute('d')).toBe(
      edgesPath(advanceAngle(angle, stepSpeed(fast, IDLE_DEG_PER_S, 0.1), 0.1)),
    )
  })

  it('só desacelera quando o card não tem mais ponteiro nem foco', async () => {
    const { path, card } = await mount('project-card')
    if (!card) throw new Error('card ausente')
    intersect(true)
    runFrame(1000)
    fireEvent.pointerEnter(card)
    const matches = vi.spyOn(card, 'matches').mockReturnValue(true)
    fireEvent.pointerLeave(card)
    runFrame(1100)
    expect(matches).toHaveBeenCalledWith(':hover, :focus-visible')
    const fast = stepSpeed(IDLE_DEG_PER_S, HOVER_DEG_PER_S, 0.1)
    expect(path.getAttribute('d')).toBe(edgesPath(advanceAngle(STATIC_ANGLE, fast, 0.1)))
  })

  it('fora de um card, o ponteiro sobre o próprio svg acelera', async () => {
    const { svg, path } = await mount()
    intersect(true)
    runFrame(1000)
    fireEvent.pointerEnter(svg)
    runFrame(1100)
    const fast = stepSpeed(IDLE_DEG_PER_S, HOVER_DEG_PER_S, 0.1)
    expect(path.getAttribute('d')).toBe(edgesPath(advanceAngle(STATIC_ANGLE, fast, 0.1)))
  })

  it('ao desmontar para de girar, solta o card e volta ao desenho fixo', async () => {
    const { path, card, unmount } = await mount('project-card')
    if (!card) throw new Error('card ausente')
    intersect(true)
    runFrame(1000)
    runFrame(1050)
    const remove = vi.spyOn(card, 'removeEventListener')
    unmount()
    expect(observers[0]?.disconnected).toBe(true)
    expect(frames.size).toBe(0)
    expect(path.getAttribute('d')).toBe(edgesPath(STATIC_ANGLE))
    expect(remove.mock.calls.map(([type]) => type).sort()).toEqual(
      ['focusin', 'focusout', 'pointerenter', 'pointerleave'].sort(),
    )
  })

  it('se o movimento reduzido liga com a página aberta, o cubo para no desenho fixo', async () => {
    const { path } = await mount()
    intersect(true)
    runFrame(1000)
    runFrame(1050)
    expect(path.getAttribute('d')).not.toBe(edgesPath(STATIC_ANGLE))
    act(() => {
      reduced.matches = true
      for (const listener of [...reduced.listeners]) listener()
    })
    expect(path.getAttribute('d')).toBe(edgesPath(STATIC_ANGLE))
    expect(frames.size).toBe(0)
  })
})
