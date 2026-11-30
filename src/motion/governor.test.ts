import { describe, expect, it } from 'vitest'
import { createQualityGovernor } from './governor'

const feed = (governor: ReturnType<typeof createQualityGovernor>, ms: number, times: number) => {
  for (let i = 0; i < times; i += 1) governor.push(ms)
}

describe('createQualityGovernor', () => {
  it('começa na qualidade alta', () => {
    expect(createQualityGovernor().level()).toBe('high')
  })

  it('mantém a qualidade quando os quadros cabem no orçamento', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 12, 40)
    expect(governor.level()).toBe('high')
  })

  it('reduz a qualidade quando a média estoura o orçamento', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 24, 10)
    expect(governor.level()).toBe('medium')
  })

  it('reduz de novo se continuar estourando', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 24, 10)
    feed(governor, 24, 10)
    expect(governor.level()).toBe('low')
  })

  it('nunca passa de baixa', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 5 })
    feed(governor, 40, 50)
    expect(governor.level()).toBe('low')
  })

  it('ignora a janela incompleta', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 40, 9)
    expect(governor.level()).toBe('high')
  })

  it('ignora um pico isolado', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 12, 9)
    governor.push(120)
    expect(governor.level()).toBe('high')
  })

  it('zera a janela depois de cada avaliação', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 24, 10)
    feed(governor, 24, 9)
    expect(governor.level()).toBe('medium')
  })

  it('tolera quadros um pouco acima do orçamento', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10, tolerance: 1.25 })
    feed(governor, 18, 10)
    feed(governor, 20, 10)
    expect(governor.level()).toBe('high')
  })

  it('reduz logo acima do limite da tolerância', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10, tolerance: 1.25 })
    feed(governor, 21, 10)
    expect(governor.level()).toBe('medium')
  })

  it.each([
    ['NaN', Number.NaN],
    ['infinito', Number.POSITIVE_INFINITY],
    ['negativo', -5],
  ])('descarta quadro inválido (%s) em vez de contá-lo', (_name, invalid) => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 12, 9)
    governor.push(invalid)
    expect(governor.level()).toBe('high')
    feed(governor, 12, 1)
    expect(governor.level()).toBe('high')
  })

  it('quadros inválidos não adiantam a janela', () => {
    const governor = createQualityGovernor({ budgetMs: 16, window: 10 })
    feed(governor, 40, 9)
    for (let i = 0; i < 5; i += 1) governor.push(Number.NaN)
    expect(governor.level()).toBe('high')
  })
})
