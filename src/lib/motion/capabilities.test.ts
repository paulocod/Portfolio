import { describe, expect, it } from 'vitest'
import { readTokens } from '../../styles/parseTokens'
import { decideScenePlan, detectWebgl, resolveScenePlan, WIDE_QUERY } from './capabilities'

const desktop = {
  webgl: true,
  reducedMotion: false,
  coarsePointer: false,
  wide: true,
}

describe('decideScenePlan', () => {
  it('usa a versão estática sem WebGL', () => {
    expect(decideScenePlan({ ...desktop, webgl: false })).toBe('static')
  })

  it('usa a versão estática com reduzir movimento', () => {
    expect(decideScenePlan({ ...desktop, reducedMotion: true })).toBe('static')
  })

  it('usa a versão estática em tela de celular', () => {
    expect(decideScenePlan({ ...desktop, wide: false, coarsePointer: true })).toBe('static')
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

  it('usa a versão leve em tablet com toque', () => {
    expect(decideScenePlan({ ...desktop, coarsePointer: true })).toBe('lite')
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

describe('WIDE_QUERY', () => {
  it('segue o breakpoint de tablet dos tokens', () => {
    expect(WIDE_QUERY).toBe(`(min-width: ${readTokens().base['bp-tablet']})`)
  })
})

describe('resolveScenePlan', () => {
  const probe = { webgl: true, cores: 8, memoryGb: 8 }
  const base = {
    override: 'auto' as const,
    probe,
    reducedMotion: false,
    coarsePointer: false,
    wide: true,
  }

  it('é static enquanto o ambiente não foi lido', () => {
    expect(resolveScenePlan({ ...base, probe: null })).toBe('static')
  })

  it('o override vale mesmo sem ambiente', () => {
    expect(resolveScenePlan({ ...base, probe: null, override: 'full' })).toBe('full')
    expect(resolveScenePlan({ ...base, override: 'lite' })).toBe('lite')
  })

  it('devolve full em desktop capaz', () => {
    expect(resolveScenePlan(base)).toBe('full')
  })

  it('repassa reduzir movimento: quem pediu menos movimento recebe static', () => {
    expect(resolveScenePlan({ ...base, reducedMotion: true })).toBe('static')
  })

  it('repassa o ponteiro de toque', () => {
    expect(resolveScenePlan({ ...base, coarsePointer: true })).toBe('lite')
  })

  it('repassa a largura', () => {
    expect(resolveScenePlan({ ...base, wide: false })).toBe('static')
  })

  it('repassa núcleos, memória e WebGL', () => {
    expect(resolveScenePlan({ ...base, probe: { ...probe, cores: 2 } })).toBe('lite')
    expect(resolveScenePlan({ ...base, probe: { ...probe, memoryGb: 2 } })).toBe('lite')
    expect(resolveScenePlan({ ...base, probe: { ...probe, webgl: false } })).toBe('static')
  })
})
