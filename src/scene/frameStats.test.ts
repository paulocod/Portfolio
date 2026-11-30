import { describe, expect, it } from 'vitest'
import { createFrameSampler } from './frameStats'

describe('createFrameSampler', () => {
  it('sem amostras não tem mediana', () => {
    expect(createFrameSampler().median()).toBeNull()
  })

  it('devolve a mediana da janela', () => {
    const sampler = createFrameSampler(5)
    for (const ms of [10, 30, 20, 50, 40]) sampler.push(ms)
    expect(sampler.median()).toBe(30)
  })

  it('mantém só as últimas amostras', () => {
    const sampler = createFrameSampler(3)
    for (const ms of [100, 100, 100, 5, 5, 5]) sampler.push(ms)
    expect(sampler.median()).toBe(5)
  })

  it('ignora intervalos de quando a cena estava parada', () => {
    const sampler = createFrameSampler(3)
    expect(sampler.push(16)).toBe(true)
    expect(sampler.push(900)).toBe(false)
    expect(sampler.push(0)).toBe(false)
    expect(sampler.median()).toBe(16)
  })
})
