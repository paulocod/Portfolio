import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createArrivalGate, pathnameOf } from './arrival'

describe('pathnameOf', () => {
  it.each([
    ['/pt/sobre', '/pt/sobre'],
    ['/pt/lab?x=1', '/pt/lab'],
    ['/pt/lab#topo', '/pt/lab'],
    ['/pt/lab?x=1#topo', '/pt/lab'],
  ])('%s vira %s', (input, expected) => {
    expect(pathnameOf(input)).toBe(expected)
  })
})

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

  it('resolve quando o caminho esperado chega', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt/sobre'))
    await vi.advanceTimersByTimeAsync(10)
    expect(state.done).toBe(false)
    gate.notify('/pt/sobre')
    await vi.advanceTimersByTimeAsync(0)
    expect(state.done).toBe(true)
  })

  it('ignora um caminho que não é o esperado', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt/sobre'))
    gate.notify('/pt')
    gate.notify('/pt/lab')
    await vi.advanceTimersByTimeAsync(100)
    expect(state.done).toBe(false)
  })

  it('desiste depois do tempo limite, para a cortina nunca ficar presa', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt/sobre'))
    await vi.advanceTimersByTimeAsync(1499)
    expect(state.done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(state.done).toBe(true)
  })

  it('o tempo limite não dispara depois de a página chegar', async () => {
    const gate = createArrivalGate(1500)
    const first = gate.wait('/pt/sobre')
    gate.notify('/pt/sobre')
    await first
    const second = settled(gate.wait('/pt/lab'))
    await vi.advanceTimersByTimeAsync(1499)
    expect(second.done).toBe(false)
  })

  it('uma nova espera libera a anterior em vez de deixá-la pendurada', async () => {
    const gate = createArrivalGate(1500)
    const first = settled(gate.wait('/pt/sobre'))
    const second = settled(gate.wait('/pt/lab'))
    await vi.advanceTimersByTimeAsync(0)
    expect(first.done).toBe(true)
    expect(second.done).toBe(false)
  })

  it('notificar sem ninguém esperando não faz nada', () => {
    const gate = createArrivalGate(1500)
    expect(() => gate.notify('/pt')).not.toThrow()
  })

  it('compara só o caminho, sem query nem hash', async () => {
    const gate = createArrivalGate(1500)
    const state = settled(gate.wait('/pt/lab?x=1#topo'))
    gate.notify('/pt/lab')
    await vi.advanceTimersByTimeAsync(0)
    expect(state.done).toBe(true)
  })
})
