import { describe, expect, it } from 'vitest'
import {
  APPEAR_MS,
  easeOut,
  INTRO_DONE,
  INTRO_MS,
  INTRO_START,
  introAt,
  RISE_MS,
  SCREEN_DELAY_MS,
  SCREEN_MS,
} from './intro'

describe('tempos da entrada', () => {
  it('a entrada inteira leva 800 ms', () => {
    expect(INTRO_MS).toBe(800)
  })

  it('a cena aparece em 500 ms, o sol sobe em 800 ms e o monitor acende em 350 ms depois de 450 ms', () => {
    expect(APPEAR_MS).toBe(500)
    expect(RISE_MS).toBe(800)
    expect(SCREEN_DELAY_MS).toBe(450)
    expect(SCREEN_MS).toBe(350)
  })

  it('o último movimento termina exatamente em 800 ms', () => {
    expect(Math.max(APPEAR_MS, RISE_MS, SCREEN_DELAY_MS + SCREEN_MS)).toBe(INTRO_MS)
  })
})

describe('easeOut', () => {
  it('começa em 0, termina em 1 e desacelera', () => {
    expect(easeOut(0)).toBe(0)
    expect(easeOut(1)).toBe(1)
    expect(easeOut(0.5)).toBeCloseTo(0.75)
  })

  it('limita o progresso ao intervalo de 0 a 1', () => {
    expect(easeOut(-2)).toBe(0)
    expect(easeOut(3)).toBe(1)
  })

  it('é monótona: nunca volta atrás', () => {
    let previous = 0
    for (let step = 0; step <= 20; step += 1) {
      const value = easeOut(step / 20)
      expect(value).toBeGreaterThanOrEqual(previous)
      previous = value
    }
  })
})

describe('introAt', () => {
  it('no instante zero a cena está invisível, o sol embaixo e o monitor apagado', () => {
    expect(introAt(0)).toEqual(INTRO_START)
    expect(INTRO_START).toEqual({ appear: 0, rise: 0, screen: 0 })
  })

  it('aos 800 ms tudo terminou', () => {
    expect(introAt(800)).toEqual(INTRO_DONE)
    expect(INTRO_DONE).toEqual({ appear: 1, rise: 1, screen: 1 })
  })

  it('depois de 800 ms continua terminado', () => {
    expect(introAt(5000)).toEqual(INTRO_DONE)
  })

  it('tempo negativo vale como o começo', () => {
    expect(introAt(-100)).toEqual(INTRO_START)
  })

  it('a cena termina de aparecer antes do sol terminar de subir', () => {
    const at = introAt(500)
    expect(at.appear).toBe(1)
    expect(at.rise).toBeLessThan(1)
  })

  it('o monitor só começa a acender depois de 450 ms', () => {
    expect(introAt(450).screen).toBe(0)
    expect(introAt(460).screen).toBeGreaterThan(0)
  })

  it('aos 400 ms o sol já subiu mais da metade (ease-out) e o monitor ainda está apagado', () => {
    const at = introAt(400)
    expect(at.rise).toBeCloseTo(0.75)
    expect(at.screen).toBe(0)
  })

  it('cada valor só cresce com o tempo', () => {
    let previous = introAt(0)
    for (let ms = 20; ms <= 800; ms += 20) {
      const now = introAt(ms)
      expect(now.appear).toBeGreaterThanOrEqual(previous.appear)
      expect(now.rise).toBeGreaterThanOrEqual(previous.rise)
      expect(now.screen).toBeGreaterThanOrEqual(previous.screen)
      previous = now
    }
  })
})
