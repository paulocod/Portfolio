import { describe, expect, it } from 'vitest'
import { dprFor, fitZoom, SVG_HEIGHT, SVG_WIDTH } from './view'

describe('fitZoom', () => {
  it('cabe a cena inteira no palco pelo lado mais apertado', () => {
    const wide = fitZoom(1280, 520, 1)
    const tall = fitZoom(640, 2000, 1)
    expect(tall).toBeCloseTo(fitZoom(SVG_WIDTH, SVG_HEIGHT, 1))
    expect(wide).toBeCloseTo(fitZoom(SVG_WIDTH, SVG_HEIGHT, 1))
  })

  it('multiplica pelo zoom limitado entre 1 e 1,5', () => {
    const base = fitZoom(640, 520, 1)
    expect(fitZoom(640, 520, 1.5)).toBeCloseTo(base * 1.5)
    expect(fitZoom(640, 520, 3)).toBeCloseTo(base * 1.5)
    expect(fitZoom(640, 520, 0.2)).toBeCloseTo(base)
  })
})

describe('dprFor', () => {
  it('full vai até 2 no nível alto', () => {
    expect(dprFor('full', 'high', 3)).toBe(2)
    expect(dprFor('full', 'high', 1.25)).toBe(1.25)
  })

  it('reduz o dpr quando o governador cai de nível', () => {
    expect(dprFor('full', 'medium', 3)).toBe(1.5)
    expect(dprFor('full', 'low', 3)).toBe(1)
  })

  it('lite fica em 1 e cai abaixo de 1 no nível baixo', () => {
    expect(dprFor('lite', 'high', 3)).toBe(1)
    expect(dprFor('lite', 'medium', 3)).toBe(1)
    expect(dprFor('lite', 'low', 3)).toBe(0.75)
  })
})
