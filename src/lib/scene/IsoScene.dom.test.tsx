import { act, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlanOverride } from '@/lib/motion/capabilities'
import { SYSTEM_MOTION_QUERY } from '@/lib/motion/motion'
import type { SceneStats } from './types'

const LABEL = 'Cena isométrica: computador, torre e cassete'

type CanvasProps = {
  plan: string
  intro: boolean
  onAppear: (value: number) => void
  onStats?: (stats: SceneStats) => void
}

const canvas = vi.hoisted(() => ({ fail: false, appear: 0.6, last: null as CanvasProps | null }))

vi.mock('./IsoCanvas', () => ({
  default: (props: CanvasProps) => {
    canvas.last = props
    if (canvas.fail) throw new Error('contexto WebGL perdido')
    const { onAppear } = props
    useEffect(() => {
      onAppear(canvas.appear)
    }, [onAppear])
    return <canvas data-testid="iso-canvas" data-plan={props.plan} />
  },
}))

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

let medias: Map<string, Media>
let matching: Set<string>

const media = (query: string): Media => {
  const existing = medias.get(query)
  if (existing) {
    existing.matches = matching.has(query)
    return existing
  }
  const created: Media = {
    matches: matching.has(query),
    media: query,
    listeners: new Set(),
    addEventListener: (_type, listener) => created.listeners.add(listener),
    removeEventListener: (_type, listener) => created.listeners.delete(listener),
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
    onchange: null,
  }
  medias.set(query, created)
  return created
}

const flip = (query: string, on: boolean) => {
  if (on) matching.add(query)
  else matching.delete(query)
  const target = media(query)
  for (const listener of [...target.listeners]) listener()
}

const WIDE = '(min-width: 768px)'
const COARSE = '(pointer: coarse)'

const setup = ({
  webgl = true,
  wide = true,
  reduced = false,
  coarse = false,
  cores = 8,
}: {
  webgl?: boolean
  wide?: boolean
  reduced?: boolean
  coarse?: boolean
  cores?: number
} = {}) => {
  matching = new Set([
    ...(wide ? [WIDE] : []),
    ...(reduced ? [SYSTEM_MOTION_QUERY] : []),
    ...(coarse ? [COARSE] : []),
  ])
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => (webgl ? ({} as RenderingContext) : null) as never,
  )
  vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(cores)
}

const load = async () => (await import('./IsoScene')).default

const mount = async (
  props: { plan?: PlanOverride; intro?: boolean; onStats?: () => void } = {},
) => {
  const IsoScene = await load()
  return render(<IsoScene label={LABEL} {...props} />)
}

const stageOf = () => {
  const stage = screen.getByRole('img', { name: LABEL }).closest<HTMLElement>('[data-plan]')
  if (!stage) throw new Error('palco ausente')
  return stage
}

const appear = () => stageOf().style.getPropertyValue('--iso-appear')

beforeEach(() => {
  vi.resetModules()
  medias = new Map()
  matching = new Set()
  canvas.fail = false
  canvas.appear = 0.6
  canvas.last = null
  localStorage.clear()
  vi.stubGlobal('matchMedia', media)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('cena no servidor', () => {
  it('o HTML do servidor já traz o SVG nomeado, no plano estático, sem canvas e sem estilo em linha', async () => {
    setup()
    const IsoScene = await load()
    const host = document.createElement('div')
    host.innerHTML = renderToString(<IsoScene label={LABEL} />)
    document.body.append(host)
    const svg = screen.getByRole('img', { name: LABEL })
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(stageOf().dataset.plan).toBe('static')
    expect(host.querySelector('canvas, [aria-hidden="true"]')).toBeNull()
    expect(host.querySelector('[style]')).toBeNull()
    host.remove()
  })

  it('com o plano forçado, o servidor reserva o lugar do canvas escondido do leitor de tela e mantém o SVG', async () => {
    setup()
    const IsoScene = await load()
    for (const plan of ['full', 'lite'] as const) {
      const host = document.createElement('div')
      host.innerHTML = renderToString(<IsoScene label={LABEL} plan={plan} />)
      document.body.append(host)
      expect(stageOf().dataset.plan).toBe(plan)
      expect(host.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1)
      expect(host.querySelector('canvas')).toBeNull()
      expect(screen.getByRole('img', { name: LABEL })).toBeTruthy()
      host.remove()
    }
  })
})

describe('escolha do plano no navegador', () => {
  it('com WebGL, tela larga e movimento livre monta a cena 3D completa sobre o SVG', async () => {
    setup()
    await mount()
    const scene = await screen.findByTestId('iso-canvas')
    expect(scene.dataset.plan).toBe('full')
    expect(stageOf().dataset.plan).toBe('full')
    expect(screen.getByRole('img', { name: LABEL })).toBeTruthy()
    expect(scene.closest('[aria-hidden="true"]')).toBeTruthy()
    expect(scene.closest('[aria-hidden="true"]')?.contains(screen.getByRole('img'))).toBe(false)
  })

  it('o wrapper do canvas não pega o ponteiro', async () => {
    setup()
    await mount()
    const scene = await screen.findByTestId('iso-canvas')
    const wrapper = scene.closest<HTMLElement>('[aria-hidden="true"]')
    if (!wrapper) throw new Error('wrapper ausente')
    expect(getComputedStyle(wrapper).pointerEvents).toBe('none')
  })

  it.each([
    ['sem WebGL', { webgl: false }],
    ['com movimento reduzido', { reduced: true }],
    ['em tela estreita', { wide: false }],
  ])('%s fica no plano estático: só o SVG, sem canvas', async (_name, caps) => {
    setup(caps)
    await mount()
    await waitFor(() => expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled())
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    expect(stageOf().dataset.plan).toBe('static')
    expect(screen.queryByTestId('iso-canvas')).toBeNull()
    expect(stageOf().querySelector('[aria-hidden="true"]')).toBeNull()
    expect(screen.getByRole('img', { name: LABEL })).toBeTruthy()
  })

  it('com ponteiro grosso usa a cena leve', async () => {
    setup({ coarse: true })
    await mount()
    expect((await screen.findByTestId('iso-canvas')).dataset.plan).toBe('lite')
  })

  it('com processador fraco usa a cena leve', async () => {
    setup({ cores: 4 })
    await mount()
    expect((await screen.findByTestId('iso-canvas')).dataset.plan).toBe('lite')
  })

  it('o plano forçado vence a detecção: full sem WebGL monta, static com WebGL não monta', async () => {
    setup({ webgl: false })
    const forced = await mount({ plan: 'full' })
    expect((await screen.findByTestId('iso-canvas')).dataset.plan).toBe('full')
    forced.unmount()
    setup()
    await mount({ plan: 'static' })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    expect(screen.queryByTestId('iso-canvas')).toBeNull()
    expect(stageOf().dataset.plan).toBe('static')
  })

  it('repassa a entrada e o aviso de quadros para o canvas', async () => {
    setup()
    const onStats = vi.fn()
    await mount({ intro: false, onStats })
    await screen.findByTestId('iso-canvas')
    expect(canvas.last?.intro).toBe(false)
    expect(canvas.last?.onStats).toBe(onStats)
    const Again = await load()
    render(<Again label="outra" />)
    await waitFor(() => expect(canvas.last?.intro).toBe(true))
  })
})

describe('troca cruzada entre SVG e canvas', () => {
  it('o valor appear do canvas vai para o palco', async () => {
    setup()
    await mount()
    await screen.findByTestId('iso-canvas')
    await waitFor(() => expect(appear()).toBe('0.6'))
  })

  it('se o canvas falha, ele sai, o appear volta a zero e o SVG fica sozinho', async () => {
    setup()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const IsoScene = await load()
    const view = render(<IsoScene label={LABEL} />)
    await screen.findByTestId('iso-canvas')
    await waitFor(() => expect(appear()).toBe('0.6'))
    canvas.fail = true
    view.rerender(<IsoScene label={LABEL} onStats={() => undefined} />)
    await waitFor(() => expect(stageOf().querySelector('[aria-hidden="true"]')).toBeNull())
    expect(appear()).toBe('0')
    expect(stageOf().dataset.plan).toBe('full')
    expect(screen.getByRole('img', { name: LABEL })).toBeTruthy()
  })

  it('se o movimento reduzido liga com a página aberta, o canvas sai e o appear volta a zero', async () => {
    setup()
    await mount()
    await screen.findByTestId('iso-canvas')
    await waitFor(() => expect(appear()).toBe('0.6'))
    act(() => flip(SYSTEM_MOTION_QUERY, true))
    await waitFor(() => expect(stageOf().dataset.plan).toBe('static'))
    expect(screen.queryByTestId('iso-canvas')).toBeNull()
    expect(appear()).toBe('0')
  })

  it('no plano estático o SVG fica opaco mesmo com um appear velho no palco', async () => {
    setup({ webgl: false })
    await mount()
    const stage = stageOf()
    stage.style.setProperty('--iso-appear', '1')
    const fallback = screen.getByRole('img', { name: LABEL }).parentElement
    if (!fallback) throw new Error('fallback ausente')
    expect(getComputedStyle(fallback).opacity).toBe('1')
  })
})
