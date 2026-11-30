import { describe, expect, it } from 'vitest'
import { createTransitionRunner } from './runner'

const deferred = () => {
  let resolve: () => void = () => {}
  let reject: (error: Error) => void = () => {}
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const setup = (overrides: Partial<Parameters<typeof createTransitionRunner>[0]> = {}) => {
  const calls: string[] = []
  const busyStates: boolean[] = []
  const steps = {
    enter: async () => void calls.push('enter'),
    navigate: async () => void calls.push('navigate'),
    exit: async () => void calls.push('exit'),
    scrollToTop: () => void calls.push('scrollToTop'),
    focusMain: () => void calls.push('focusMain'),
    begin: () => void calls.push('begin'),
    onBusy: (busy: boolean) => void busyStates.push(busy),
    ...overrides,
  }
  return { runner: createTransitionRunner(steps), calls, busyStates }
}

describe('sequência da transição', () => {
  it('cobre, navega, volta ao topo, descobre e só então leva o foco ao main', async () => {
    const { runner, calls } = setup()
    expect(await runner.run()).toBe(true)
    expect(calls).toEqual(['begin', 'enter', 'navigate', 'scrollToTop', 'exit', 'focusMain'])
  })

  it('só navega depois de a cortina cobrir a tela', async () => {
    const entering = deferred()
    const { runner, calls } = setup({
      enter: () => {
        calls.push('enter')
        return entering.promise
      },
    })
    const running = runner.run()
    await Promise.resolve()
    expect(calls).toEqual(['begin', 'enter'])
    entering.resolve()
    await running
    expect(calls[2]).toBe('navigate')
  })

  it('só descobre depois de a página nova estar pronta', async () => {
    const ready = deferred()
    const { runner, calls } = setup({
      navigate: () => {
        calls.push('navigate')
        return ready.promise
      },
    })
    const running = runner.run()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(calls).toEqual(['begin', 'enter', 'navigate'])
    ready.resolve()
    await running
    expect(calls).toEqual(['begin', 'enter', 'navigate', 'scrollToTop', 'exit', 'focusMain'])
  })
})

describe('clique repetido', () => {
  it('um segundo clique durante a transição não navega de novo', async () => {
    const entering = deferred()
    let navigations = 0
    const { runner } = setup({
      enter: () => entering.promise,
      navigate: async () => {
        navigations += 1
      },
    })
    const first = runner.run()
    const second = await runner.run()
    const third = await runner.run()
    expect(second).toBe(false)
    expect(third).toBe(false)
    entering.resolve()
    expect(await first).toBe(true)
    expect(navigations).toBe(1)
  })

  it('depois que termina, uma nova transição é aceita', async () => {
    let navigations = 0
    const { runner } = setup({
      navigate: async () => {
        navigations += 1
      },
    })
    await runner.run()
    expect(runner.isBusy()).toBe(false)
    expect(await runner.run()).toBe(true)
    expect(navigations).toBe(2)
  })

  it('avisa quando fica ocupado e quando libera', async () => {
    const { runner, busyStates } = setup()
    await runner.run()
    expect(busyStates).toEqual([true, false])
  })

  it('fica ocupado durante toda a sequência', async () => {
    const ready = deferred()
    const { runner } = setup({ navigate: () => ready.promise })
    const running = runner.run()
    await Promise.resolve()
    expect(runner.isBusy()).toBe(true)
    ready.resolve()
    await running
    expect(runner.isBusy()).toBe(false)
  })
})

describe('falha na navegação', () => {
  it('descobre a tela, libera a trava e não leva o foco', async () => {
    const { runner, calls, busyStates } = setup({
      navigate: async () => {
        throw new Error('rede')
      },
    })
    expect(await runner.run()).toBe(false)
    expect(calls).toEqual(['begin', 'enter', 'exit'])
    expect(runner.isBusy()).toBe(false)
    expect(busyStates).toEqual([true, false])
  })

  it('depois de uma falha, uma nova transição funciona', async () => {
    let fail = true
    const { runner } = setup({
      navigate: async () => {
        if (fail) throw new Error('rede')
      },
    })
    await runner.run()
    fail = false
    expect(await runner.run()).toBe(true)
  })

  it('falha ao cobrir a tela também libera a trava', async () => {
    const { runner } = setup({
      enter: async () => {
        throw new Error('animação')
      },
    })
    expect(await runner.run()).toBe(false)
    expect(runner.isBusy()).toBe(false)
  })

  it('falha ao descobrir a tela libera a trava e não leva o foco', async () => {
    const { runner, calls } = setup({
      exit: async () => {
        throw new Error('animação')
      },
    })
    expect(await runner.run()).toBe(false)
    expect(runner.isBusy()).toBe(false)
    expect(calls).not.toContain('focusMain')
  })

  it('o begin roda antes de a cortina começar, para a busca da página correr junto', async () => {
    const order: string[] = []
    const { runner } = setup({
      begin: () => void order.push('begin'),
      enter: async () => void order.push('enter'),
    })
    await runner.run()
    expect(order).toEqual(['begin', 'enter'])
  })

  it('sem begin a sequência segue igual', async () => {
    const { runner, calls } = setup({ begin: undefined })
    expect(await runner.run()).toBe(true)
    expect(calls).toEqual(['enter', 'navigate', 'scrollToTop', 'exit', 'focusMain'])
  })

  it('falha no begin libera a trava e descobre a tela', async () => {
    const { runner, calls } = setup({
      begin: () => {
        throw new Error('prefetch')
      },
    })
    expect(await runner.run()).toBe(false)
    expect(calls).toEqual(['exit'])
    expect(runner.isBusy()).toBe(false)
  })
})
