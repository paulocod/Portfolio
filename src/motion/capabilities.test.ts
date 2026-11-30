import { describe, expect, it } from 'vitest'
import { decideScenePlan, detectWebgl } from './capabilities'

const desktop = {
  webgl: true,
  reducedMotion: false,
  coarsePointer: false,
  width: 1440,
}

describe('decideScenePlan', () => {
  it('usa a versão estática sem WebGL', () => {
    expect(decideScenePlan({ ...desktop, webgl: false })).toBe('static')
  })

  it('usa a versão estática com reduzir movimento', () => {
    expect(decideScenePlan({ ...desktop, reducedMotion: true })).toBe('static')
  })

  it('usa a versão estática em tela de celular', () => {
    expect(decideScenePlan({ ...desktop, width: 390, coarsePointer: true })).toBe('static')
  })

  it('usa a versão leve em dispositivo fraco', () => {
    expect(decideScenePlan({ ...desktop, cores: 4, memoryGb: 4 })).toBe('lite')
  })

  it('usa a versão leve só com poucos núcleos', () => {
    expect(decideScenePlan({ ...desktop, cores: 4, memoryGb: 16 })).toBe('lite')
  })

  it('usa a versão leve só com pouca memória', () => {
    expect(decideScenePlan({ ...desktop, cores: 16, memoryGb: 4 })).toBe('lite')
  })

  it('em 768 px já deixa de ser estática', () => {
    expect(decideScenePlan({ ...desktop, width: 768 })).toBe('full')
    expect(decideScenePlan({ ...desktop, width: 767 })).toBe('static')
  })

  it('usa a versão leve em tablet com toque', () => {
    expect(decideScenePlan({ ...desktop, width: 1024, coarsePointer: true })).toBe('lite')
  })

  it('usa a versão completa em desktop capaz', () => {
    expect(decideScenePlan({ ...desktop, cores: 8, memoryGb: 8 })).toBe('full')
  })

  it('assume completa quando o navegador não informa memória nem núcleos', () => {
    expect(decideScenePlan(desktop)).toBe('full')
  })
})

describe('detectWebgl', () => {
  it('é falso quando o contexto não existe', () => {
    const doc = { createElement: () => ({ getContext: () => null }) } as unknown as Document
    expect(detectWebgl(doc)).toBe(false)
  })

  it('é verdadeiro quando o contexto existe', () => {
    const doc = { createElement: () => ({ getContext: () => ({}) }) } as unknown as Document
    expect(detectWebgl(doc)).toBe(true)
  })

  it('libera o contexto de teste depois de detectar', () => {
    let released = 0
    const context = {
      getExtension: (name: string) =>
        name === 'WEBGL_lose_context' ? { loseContext: () => (released += 1) } : null,
    }
    const doc = { createElement: () => ({ getContext: () => context }) } as unknown as Document
    expect(detectWebgl(doc)).toBe(true)
    expect(released).toBe(1)
  })

  it('é falso quando criar o canvas lança erro', () => {
    const doc = {
      createElement: () => {
        throw new Error('sem canvas')
      },
    } as unknown as Document
    expect(detectWebgl(doc)).toBe(false)
  })
})
