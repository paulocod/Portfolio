import { describe, expect, it } from 'vitest'
import { CURTAIN_MS, CURTAIN_SAMPLES, curtainEnter, curtainExit, curtainPlan } from './curtain'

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
  it('a cortina leva 360 ms entrando e 360 ms saindo', () => {
    const plan = curtainPlan()
    expect(CURTAIN_MS).toBe(360)
    expect(plan.enter.duration).toBe(360)
    expect(plan.exit.duration).toBe(360)
  })

  it('entra acelerando e sai desacelerando, como o power2.in e o power2.out do lab', () => {
    const plan = curtainPlan()
    expect(plan.enter.easing).toBe('cubic-bezier(0.11, 0, 0.5, 0)')
    expect(plan.exit.easing).toBe('cubic-bezier(0.5, 1, 0.89, 1)')
  })

  it('amostra a cortina em vários quadros-chave, para a borda inclinada não virar um corte reto', () => {
    const plan = curtainPlan()
    expect(CURTAIN_SAMPLES).toBeGreaterThanOrEqual(8)
    expect(plan.enter.keyframes).toHaveLength(CURTAIN_SAMPLES + 1)
    expect(plan.exit.keyframes).toHaveLength(CURTAIN_SAMPLES + 1)
    plan.enter.keyframes.forEach((frame, index) => {
      expect(frame.clipPath).toBe(curtainEnter(index / CURTAIN_SAMPLES))
    })
    plan.exit.keyframes.forEach((frame, index) => {
      expect(frame.clipPath).toBe(curtainExit(index / CURTAIN_SAMPLES))
    })
  })

  it('no meio do caminho a borda é a diagonal do lab, e não uma linha vertical', () => {
    const middle = curtainPlan().enter.keyframes[CURTAIN_SAMPLES / 2].clipPath
    expect(middle).toBe('polygon(0% 0%, 65% 0%, 35% 100%, 0% 100%)')
  })

  it('começa vazia, termina cobrindo tudo e todos os quadros têm quatro pontos', () => {
    const { enter, exit } = curtainPlan()
    expect(enter.keyframes[0].clipPath).toBe(curtainEnter(0))
    expect(enter.keyframes.at(-1)?.clipPath).toBe(curtainEnter(1))
    expect(exit.keyframes.at(-1)?.clipPath).toBe(curtainExit(1))
    for (const frame of [...enter.keyframes, ...exit.keyframes]) {
      expect(frame.clipPath.match(/%\s+\d+%/g)).toHaveLength(4)
    }
  })

  it('a saída começa onde a entrada terminou: tela inteira coberta', () => {
    const plan = curtainPlan()
    expect(plan.exit.keyframes[0].clipPath).toBe(plan.enter.keyframes.at(-1)?.clipPath)
  })
})
