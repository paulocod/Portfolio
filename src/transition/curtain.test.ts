import { describe, expect, it } from 'vitest'
import { CURTAIN_MS, curtainEnter, curtainExit, curtainPlan, FADE_STEP_MS } from './curtain'

describe('curtainEnter', () => {
  it('começa sem cobrir nada', () => {
    expect(curtainEnter(0)).toBe('polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)')
  })

  it('termina cobrindo a tela inteira', () => {
    expect(curtainEnter(1)).toBe('polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)')
  })

  it('tem a borda de ataque inclinada no meio do caminho', () => {
    expect(curtainEnter(0.5)).toBe('polygon(0% 0%, 65% 0%, 35% 100%, 0% 100%)')
  })

  it('limita o progresso ao intervalo de 0 a 1', () => {
    expect(curtainEnter(-1)).toBe(curtainEnter(0))
    expect(curtainEnter(4)).toBe(curtainEnter(1))
  })
})

describe('curtainExit', () => {
  it('começa cobrindo a tela inteira', () => {
    expect(curtainExit(0)).toBe('polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)')
  })

  it('termina sem cobrir nada, pelo lado oposto', () => {
    expect(curtainExit(1)).toBe('polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)')
  })

  it('tem a borda de saída inclinada no meio do caminho', () => {
    expect(curtainExit(0.5)).toBe('polygon(65% 0%, 100% 0%, 100% 100%, 35% 100%)')
  })
})

describe('curtainPlan', () => {
  it('a cortina leva 360 ms entrando e 360 ms saindo, em ease-in-out', () => {
    const plan = curtainPlan(false)
    expect(CURTAIN_MS).toBe(360)
    expect(plan.enter.duration).toBe(360)
    expect(plan.exit.duration).toBe(360)
    expect(plan.enter.easing).toBe('ease-in-out')
    expect(plan.exit.easing).toBe('ease-in-out')
  })

  it('entra de vazio a cheio e sai de cheio a vazio, pelo lado oposto', () => {
    const plan = curtainPlan(false)
    expect(plan.enter.keyframes).toEqual([
      { clipPath: curtainEnter(0) },
      { clipPath: curtainEnter(1) },
    ])
    expect(plan.exit.keyframes).toEqual([
      { clipPath: curtainExit(0) },
      { clipPath: curtainExit(1) },
    ])
  })

  it('a saída começa onde a entrada terminou: tela inteira coberta', () => {
    const plan = curtainPlan(false)
    expect(plan.exit.keyframes[0].clipPath).toBe(plan.enter.keyframes[1].clipPath)
  })

  it('com reduzir movimento vira fade, sem recorte e sem deslocamento', () => {
    const plan = curtainPlan(true)
    expect(plan.enter.keyframes).toEqual([
      { clipPath: 'none', opacity: 0 },
      { clipPath: 'none', opacity: 1 },
    ])
    expect(plan.exit.keyframes).toEqual([
      { clipPath: 'none', opacity: 1 },
      { clipPath: 'none', opacity: 0 },
    ])
  })

  it('o fade completo dura 120 ms: 60 ms para cobrir e 60 ms para descobrir', () => {
    const plan = curtainPlan(true)
    expect(FADE_STEP_MS).toBe(60)
    expect(plan.enter.duration + plan.exit.duration).toBe(120)
    expect(plan.enter.easing).toBe('linear')
  })
})
