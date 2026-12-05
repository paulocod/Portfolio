import { describe, expect, it, vi } from 'vitest'
import { isReduced } from '@/lib/motion/motion'
import { createClickHandler, createCurtain, type OverlayLike } from './controller'
import { curtainPlan } from './curtain'

type Call = { keyframes: unknown; options: { duration: number; easing: string; fill: string } }

const setup = (
  options: {
    reduced?: boolean
    animate?: boolean
    failEnter?: boolean
    failExit?: boolean
    holdGate?: boolean
  } = {},
) => {
  const log: string[] = []
  const animations: { cancel: () => void; spy: ReturnType<typeof vi.fn> }[] = []
  const calls: Call[] = []
  const style = { visibility: 'hidden', pointerEvents: 'none', willChange: '' }
  const snapshots: { visibility: string; pointerEvents: string; willChange: string }[] = []
  let playing = 0

  const overlay: OverlayLike = {
    style,
    getAnimations: () => animations,
    ...(options.animate === false
      ? {}
      : {
          animate: (keyframes, opts) => {
            playing += 1
            const index = playing
            calls.push({ keyframes, options: opts })
            snapshots.push({ ...style })
            log.push(index === 1 ? 'enter' : 'exit')
            const spy = vi.fn()
            const animation = { cancel: () => spy(), spy }
            animations.push(animation)
            const failing = (index === 1 && options.failEnter) || (index === 2 && options.failExit)
            return { finished: failing ? Promise.reject(new Error('animação')) : Promise.resolve() }
          },
        }),
  }

  const router = {
    push: (target: string) => void log.push(`push:${target}`),
    prefetch: (target: string) => void log.push(`prefetch:${target}`),
  }
  let releaseGate: () => void = () => {}
  const gate = {
    wait: (from: string) => {
      log.push(`wait:${from}`)
      if (!options.holdGate) return Promise.resolve()
      return new Promise<void>((resolve) => {
        releaseGate = resolve
      })
    },
  }
  const page = {
    pathname: () => '/pt',
    scrollToTop: () => void log.push('top'),
    focusMain: () => void log.push('focus'),
  }

  const curtain = createCurtain({
    overlay,
    gate,
    router,
    page,
    reducedMotion: () => options.reduced ?? false,
    nextFrame: async () => void log.push('frame'),
  })
  return { curtain, log, style, animations, calls, snapshots, release: () => releaseGate() }
}

describe('sequência real da cortina', () => {
  it('busca a página, cobre, espera a rota, navega, volta ao topo, descobre e foca o main', async () => {
    const { curtain, log } = setup()
    expect(await curtain.go('/pt/sobre')).toBe(true)
    expect(log).toEqual([
      'prefetch:/pt/sobre',
      'enter',
      'wait:/pt',
      'push:/pt/sobre',
      'frame',
      'top',
      'exit',
      'focus',
    ])
  })

  it('só navega depois de a entrada terminar', async () => {
    const { curtain, log } = setup()
    await curtain.go('/pt/sobre')
    expect(log.indexOf('push:/pt/sobre')).toBeGreaterThan(log.indexOf('enter'))
  })

  it('durante a entrada o overlay está visível, captura o ponteiro e promove a camada', async () => {
    const { curtain, snapshots } = setup()
    await curtain.go('/pt/sobre')
    expect(snapshots[0]).toEqual({
      visibility: 'visible',
      pointerEvents: 'auto',
      willChange: 'clip-path',
    })
  })

  it('usa o plano da cortina: 360 ms com os quadros-chave', async () => {
    const normal = setup()
    await normal.curtain.go('/pt/sobre')
    expect(normal.calls[0].keyframes).toEqual(curtainPlan().enter.keyframes)
    expect(normal.calls[0].options).toEqual({
      duration: 360,
      easing: curtainPlan().enter.easing,
      fill: 'forwards',
    })
    expect(normal.calls[1].keyframes).toEqual(curtainPlan().exit.keyframes)
  })
})

describe('com as animações desligadas', () => {
  it.each([
    ['prefers-reduced-motion: reduce', { system: true, paused: false }],
    ['data-motion="reduced" pelo botão de pausa', { system: false, paused: true }],
  ])('%s: troca a página na hora, sem cortina nem fade', async (_source, motion) => {
    const { curtain, log, calls, style } = setup({ reduced: isReduced(motion) })
    expect(await curtain.go('/pt/sobre')).toBe(true)
    expect(calls).toEqual([])
    expect(log).toEqual([
      'prefetch:/pt/sobre',
      'wait:/pt',
      'push:/pt/sobre',
      'frame',
      'top',
      'focus',
    ])
    expect(style).toEqual({ visibility: 'hidden', pointerEvents: 'none', willChange: '' })
  })
})

describe('limpeza do overlay', () => {
  it('ao fim, o overlay volta a ficar escondido, sem capturar o ponteiro e sem will-change', async () => {
    const { curtain, style } = setup()
    await curtain.go('/pt/sobre')
    expect(style).toEqual({ visibility: 'hidden', pointerEvents: 'none', willChange: '' })
  })

  it('cancela as animações presas pelo fill: forwards', async () => {
    const { curtain, animations } = setup()
    await curtain.go('/pt/sobre')
    expect(animations).toHaveLength(2)
    for (const animation of animations) expect(animation.spy).toHaveBeenCalled()
  })

  it('limpa mesmo quando a animação de saída falha, e não leva o foco', async () => {
    const { curtain, style, log } = setup({ failExit: true })
    expect(await curtain.go('/pt/sobre')).toBe(false)
    expect(style).toEqual({ visibility: 'hidden', pointerEvents: 'none', willChange: '' })
    expect(curtain.isBusy()).toBe(false)
    expect(log).not.toContain('focus')
  })

  it('limpa mesmo quando a animação de entrada falha', async () => {
    const { curtain, style } = setup({ failEnter: true })
    expect(await curtain.go('/pt/sobre')).toBe(false)
    expect(style).toEqual({ visibility: 'hidden', pointerEvents: 'none', willChange: '' })
    expect(curtain.isBusy()).toBe(false)
  })

  it('sem Web Animations a cortina não trava: troca a página e limpa', async () => {
    const { curtain, style, log } = setup({ animate: false })
    expect(await curtain.go('/pt/sobre')).toBe(true)
    expect(style.visibility).toBe('hidden')
    expect(log).toContain('push:/pt/sobre')
  })
})

describe('scroll e hash', () => {
  it('volta ao topo na troca de página', async () => {
    const { curtain, log } = setup()
    await curtain.go('/pt/sobre')
    expect(log).toContain('top')
  })

  it('com hash no destino deixa o Next rolar até a âncora', async () => {
    const { curtain, log } = setup()
    await curtain.go('/pt/sobre#projetos')
    expect(log).not.toContain('top')
    expect(log).toContain('focus')
  })
})

describe('voltar durante a entrada', () => {
  it('cancela a navegação pendente, descobre a tela e não foca', async () => {
    const { curtain, log, style } = setup()
    const running = curtain.go('/pt/sobre')
    curtain.abort()
    expect(await running).toBe(false)
    expect(log.some((entry) => entry.startsWith('push:'))).toBe(false)
    expect(log).not.toContain('focus')
    expect(log).not.toContain('top')
    expect(style.visibility).toBe('hidden')
    expect(curtain.isBusy()).toBe(false)
  })

  it('depois que a navegação começou, um voltar é do usuário e não cancela nada', async () => {
    const { curtain, log, release } = setup({ holdGate: true })
    const running = curtain.go('/pt/sobre')
    await vi.waitFor(() => expect(log).toContain('push:/pt/sobre'))
    curtain.abort()
    release()
    expect(await running).toBe(true)
    expect(log).toContain('focus')
  })

  it('um voltar ignorado no meio da navegação não aborta a transição seguinte', async () => {
    const { curtain, log, release } = setup({ holdGate: true })
    const first = curtain.go('/pt/sobre')
    await vi.waitFor(() => expect(log).toContain('push:/pt/sobre'))
    curtain.abort()
    release()
    await first
    const second = curtain.go('/pt/journal')
    await vi.waitFor(() => expect(log).toContain('push:/pt/journal'))
    release()
    expect(await second).toBe(true)
  })

  it('abort sem transição em andamento não deixa lixo para a próxima', async () => {
    const { curtain } = setup()
    curtain.abort()
    expect(await curtain.go('/pt/sobre')).toBe(true)
  })
})

describe('clique repetido', () => {
  it('um segundo go durante a transição não navega de novo', async () => {
    const { curtain, log } = setup()
    const first = curtain.go('/pt/sobre')
    const second = await curtain.go('/pt/journal')
    await first
    expect(second).toBe(false)
    expect(log.filter((entry) => entry.startsWith('push:'))).toEqual(['push:/pt/sobre'])
  })
})

describe('tratamento do clique', () => {
  const here = () => ({ origin: 'https://paulocampos.dev.br', pathname: '/pt', search: '' })
  const anchor = {
    href: 'https://paulocampos.dev.br/pt/sobre',
    target: '',
    download: false,
    transition: null,
  }
  const click = (overrides: Record<string, unknown> = {}) => ({
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    preventDefault: vi.fn(),
    ...overrides,
  })

  const make = (busy = false) => {
    const go = vi.fn(async () => true)
    const handler = createClickHandler({ here, curtain: { isBusy: () => busy, go } })
    return { go, handler }
  }

  it('clique simples em link interno impede a navegação nativa e inicia a cortina', () => {
    const { go, handler } = make()
    const event = click()
    handler(event, anchor)
    expect(event.preventDefault).toHaveBeenCalledTimes(1)
    expect(go).toHaveBeenCalledWith('/pt/sobre')
  })

  it('durante a transição engole o clique: impede a navegação nativa e não inicia outra', () => {
    const { go, handler } = make(true)
    const event = click()
    handler(event, anchor)
    expect(event.preventDefault).toHaveBeenCalledTimes(1)
    expect(go).not.toHaveBeenCalled()
  })

  it.each([
    ['com Ctrl', { ctrlKey: true }],
    ['com Meta', { metaKey: true }],
    ['do botão do meio', { button: 1 }],
    ['já tratado', { defaultPrevented: true }],
  ])('clique %s não é interceptado', (_name, overrides) => {
    const { go, handler } = make()
    const event = click(overrides)
    handler(event, anchor)
    expect(event.preventDefault).not.toHaveBeenCalled()
    expect(go).not.toHaveBeenCalled()
  })

  it('sem âncora, ou com link que não vira transição, não intercepta', () => {
    const { go, handler } = make()
    const semAncora = click()
    handler(semAncora, null)
    const idioma = click()
    handler(idioma, { ...anchor, transition: 'off' })
    const externo = click()
    handler(externo, { ...anchor, href: 'https://github.com/paulocod' })
    for (const event of [semAncora, idioma, externo])
      expect(event.preventDefault).not.toHaveBeenCalled()
    expect(go).not.toHaveBeenCalled()
  })
})
