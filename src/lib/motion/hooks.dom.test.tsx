import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlanOverride } from './capabilities'
import { MOTION_KEY, SYSTEM_MOTION_QUERY } from './motionState'

let hooks: typeof import('./hooks')

const stubMedia = (matching: string[]) => {
  const active = new Set(matching)
  const listeners = new Map<string, Set<() => void>>()
  const of = (query: string) => {
    const found = listeners.get(query) ?? new Set<() => void>()
    listeners.set(query, found)
    return found
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return active.has(query)
    },
    media: query,
    addEventListener: (_type: string, listener: () => void) => of(query).add(listener),
    removeEventListener: (_type: string, listener: () => void) => of(query).delete(listener),
  }))
  return {
    set: (query: string, on: boolean) =>
      act(() => {
        if (on) active.add(query)
        else active.delete(query)
        for (const listener of [...of(query)]) listener()
      }),
    count: (query: string) => of(query).size,
  }
}

const load = async (matching: string[] = []) => {
  const media = stubMedia(matching)
  vi.resetModules()
  hooks = await import('./hooks')
  return media
}

const Coarse = () => <p>{String(hooks.useMedia('(pointer: coarse)'))}</p>

const Toggle = () => {
  const { state, toggle } = hooks.useMotion()
  return (
    <button type="button" aria-pressed={state.reduced} onClick={toggle}>
      Parar
    </button>
  )
}

const Reduced = () => <p>{hooks.useReducedMotion() ? 'parado' : 'animando'}</p>

const State = () => <p>{JSON.stringify(hooks.useMotion().state)}</p>

const ServerView = () => (
  <p>
    {JSON.stringify(hooks.useMotion().state)} {String(hooks.useMedia('(pointer: coarse)'))}
  </p>
)

const Plan = ({ override }: { override?: PlanOverride }) => <p>{hooks.useScenePlan(override)}</p>

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  localStorage.clear()
  Reflect.deleteProperty(document.documentElement.dataset, 'motion')
})

describe('useMedia', () => {
  it('lê a consulta, acompanha a mudança e para de ouvir ao desmontar', async () => {
    const media = await load()
    const { unmount } = render(<Coarse />)
    expect(screen.getByText('false')).toBeTruthy()
    media.set('(pointer: coarse)', true)
    expect(screen.getByText('true')).toBeTruthy()
    unmount()
    expect(media.count('(pointer: coarse)')).toBe(0)
  })
})

describe('useMotion e useReducedMotion', () => {
  it('compartilham um estado só: parar em um componente reduz o movimento no outro', async () => {
    await load()
    render(
      <>
        <Toggle />
        <Reduced />
      </>,
    )
    expect(screen.getByText('animando')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Parar' }))
    expect(screen.getByText('parado')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Parar' }).getAttribute('aria-pressed')).toBe('true')
    expect(localStorage.getItem(MOTION_KEY)).toBe('reduced')
  })

  it('o sistema pedindo menos movimento reduz, e a mudança dele chega à tela', async () => {
    const media = await load()
    render(<Reduced />)
    media.set(SYSTEM_MOTION_QUERY, true)
    expect(screen.getByText('parado')).toBeTruthy()
  })

  it('a escolha guardada vale no cliente', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    await load()
    render(<State />)
    expect(screen.getByText('{"system":false,"paused":true,"reduced":true}')).toBeTruthy()
  })

  it('outra aba parando as animações chega à tela', async () => {
    await load()
    render(<Reduced />)
    act(() => {
      localStorage.setItem(MOTION_KEY, 'reduced')
      window.dispatchEvent(new StorageEvent('storage', { key: MOTION_KEY }))
    })
    expect(screen.getByText('parado')).toBeTruthy()
  })

  it('no HTML do servidor começa animando, para a hidratação bater', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    await load(['(pointer: coarse)'])
    expect(renderToString(<ServerView />).replaceAll('&quot;', '"')).toContain(
      '{"system":false,"paused":false,"reduced":false}<!-- --> <!-- -->false',
    )
  })
})

describe('useScenePlan', () => {
  it.each(['full', 'lite', 'static'] as const)(
    'o override %s vale sem consultar o ambiente',
    async (plan) => {
      await load([SYSTEM_MOTION_QUERY])
      render(<Plan override={plan} />)
      expect(screen.getByText(plan)).toBeTruthy()
    },
  )

  it('no automático, com menos movimento, o plano é estático', async () => {
    await load([SYSTEM_MOTION_QUERY, '(min-width: 768px)'])
    render(<Plan />)
    expect(screen.getByText('static')).toBeTruthy()
  })

  it('no HTML do servidor o plano automático é estático', async () => {
    await load(['(min-width: 768px)'])
    expect(renderToString(<Plan override="auto" />)).toBe('<p>static</p>')
  })
})
