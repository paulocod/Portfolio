import { describe, expect, it } from 'vitest'
import { pointerMotionEnabled } from './pointerMotion'

describe('pointerMotionEnabled', () => {
  it('liga só com ponteiro fino e sem pedido de reduzir movimento', () => {
    expect(pointerMotionEnabled({ finePointer: true, reducedMotion: false })).toBe(true)
  })

  it('fica desligado em touch', () => {
    expect(pointerMotionEnabled({ finePointer: false, reducedMotion: false })).toBe(false)
  })

  it('fica desligado com reduzir movimento', () => {
    expect(pointerMotionEnabled({ finePointer: true, reducedMotion: true })).toBe(false)
  })

  it('fica desligado com as duas condições contrárias', () => {
    expect(pointerMotionEnabled({ finePointer: false, reducedMotion: true })).toBe(false)
  })
})
