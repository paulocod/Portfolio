import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createArrivalGate } from './arrival'

describe('createArrivalGate', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const settled = (promise: Promise<void>) => {
    const state = { done: false }
    void promise.then(() => {
      state.done = true
    })
    return state
  }

  it('resolve na primeira troca de rota depois de começar a esperar', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt'))
    await vi.advanceTimersByTimeAsync(10)
    expect(state.done).toBe(false)
    gate.notify('/pt/sobre')
    await vi.advanceTimersByTimeAsync(0)
    expect(state.done).toBe(true)
  })

  it('resolve em um redirect, quando a rota final não é a pedida', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt/sobre'))
    gate.notify('/pt')
    await vi.advanceTimersByTimeAsync(0)
    expect(state.done).toBe(true)
  })

  it('ignora o aviso da rota em que já estava', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt'))
    gate.notify('/pt')
    gate.notify('/pt')
    await vi.advanceTimersByTimeAsync(100)
    expect(state.done).toBe(false)
  })

  it('desiste depois do tempo limite, para a cortina nunca ficar presa', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt'))
    await vi.advanceTimersByTimeAsync(1499)
    expect(state.done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(state.done).toBe(true)
  })

  it('o tempo limite não dispara depois de a página chegar', async () => {
    const gate = createArrivalGate(1500)
    const first = gate.wait('/pt')
    gate.notify('/pt/sobre')
    await first
    const second = settled(gate.wait('/pt/sobre'))
    await vi.advanceTimersByTimeAsync(1499)
    expect(second.done).toBe(false)
  })

  it('uma nova espera libera a anterior em vez de deixá-la pendurada', async () => {
    const gate = createArrivalGate(1500)
    const first = settled(gate.wait('/pt'))
    const second = settled(gate.wait('/pt'))
    await vi.advanceTimersByTimeAsync(0)
    expect(first.done).toBe(true)
    expect(second.done).toBe(false)
  })

  it('avisar sem ninguém esperando não faz nada', () => {
    const gate = createArrivalGate(1500)
    expect(() => gate.notify('/pt')).not.toThrow()
  })

  it('depois de resolver, um aviso repetido não afeta a espera seguinte', async () => {
    const gate = createArrivalGate(1500)
    const first = gate.wait('/pt')
    gate.notify('/pt/sobre')
    await first
    const second = settled(gate.wait('/pt/sobre'))
    gate.notify('/pt/sobre')
    await vi.advanceTimersByTimeAsync(10)
    expect(second.done).toBe(false)
  })
})
