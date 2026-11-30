import { describe, expect, it } from 'vitest'
import { clsOf, formatMetrics, inpOf, lcpOf, median, rate, type VitalsSummary } from './vitals'

describe('median', () => {
  it('é o do meio, ou a média dos dois do meio', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
  })

  it('não altera a lista recebida', () => {
    const input = [3, 1, 2]
    median(input)
    expect(input).toEqual([3, 1, 2])
  })

  it('sem valores, não há mediana', () => {
    expect(median([])).toBeNull()
  })
})

describe('lcpOf', () => {
  it('é o início do último candidato', () => {
    expect(lcpOf([{ startTime: 300 }, { startTime: 900 }, { startTime: 1200 }])).toBe(1200)
  })

  it('sem candidato, não há valor', () => {
    expect(lcpOf([])).toBeNull()
  })
})

describe('clsOf', () => {
  it('soma os deslocamentos de uma mesma janela', () => {
    const shifts = [
      { startTime: 100, value: 0.02, hadRecentInput: false },
      { startTime: 600, value: 0.03, hadRecentInput: false },
    ]
    expect(clsOf(shifts)).toBeCloseTo(0.05, 6)
  })

  it('ignora deslocamentos logo depois de uma entrada da pessoa', () => {
    const shifts = [
      { startTime: 100, value: 0.5, hadRecentInput: true },
      { startTime: 200, value: 0.01, hadRecentInput: false },
    ]
    expect(clsOf(shifts)).toBeCloseTo(0.01, 6)
  })

  it('abre outra janela depois de 1 s sem deslocamento e fica com a pior', () => {
    const shifts = [
      { startTime: 100, value: 0.04, hadRecentInput: false },
      { startTime: 2000, value: 0.03, hadRecentInput: false },
      { startTime: 2500, value: 0.03, hadRecentInput: false },
    ]
    expect(clsOf(shifts)).toBeCloseTo(0.06, 6)
  })

  it('na borda de 1 s sem deslocamento já abre outra janela, como o web-vitals', () => {
    const shifts = [
      { startTime: 0, value: 0.04, hadRecentInput: false },
      { startTime: 1000, value: 0.03, hadRecentInput: false },
    ]
    expect(clsOf(shifts)).toBeCloseTo(0.04, 6)
  })

  it('na borda de 5 s de duração também abre outra janela', () => {
    const shifts = [
      { startTime: 0, value: 0.01, hadRecentInput: false },
      { startTime: 900, value: 0.01, hadRecentInput: false },
      { startTime: 1800, value: 0.01, hadRecentInput: false },
      { startTime: 2700, value: 0.01, hadRecentInput: false },
      { startTime: 3600, value: 0.01, hadRecentInput: false },
      { startTime: 4500, value: 0.01, hadRecentInput: false },
      { startTime: 5000, value: 0.5, hadRecentInput: false },
    ]
    expect(clsOf(shifts)).toBeCloseTo(0.5, 6)
  })

  it('uma janela não passa de 5 s', () => {
    const shifts = Array.from({ length: 12 }, (_, index) => ({
      startTime: index * 800,
      value: 0.01,
      hadRecentInput: false,
    }))
    expect(clsOf(shifts)).toBeCloseTo(0.07, 6)
  })

  it('sem deslocamentos é zero', () => {
    expect(clsOf([])).toBe(0)
  })
})

describe('inpOf', () => {
  it('com poucas interações, é a mais lenta', () => {
    const events = [
      { interactionId: 1, duration: 40 },
      { interactionId: 2, duration: 120 },
      { interactionId: 3, duration: 64 },
    ]
    expect(inpOf(events)).toBe(120)
  })

  it('várias partes da mesma interação contam uma vez, pela mais longa', () => {
    const events = [
      { interactionId: 7, duration: 30 },
      { interactionId: 7, duration: 90 },
      { interactionId: 8, duration: 50 },
    ]
    expect(inpOf(events)).toBe(90)
  })

  it('ignora eventos sem interação', () => {
    expect(inpOf([{ interactionId: 0, duration: 500 }])).toBeNull()
    expect(inpOf([])).toBeNull()
  })

  it('a cada 50 interações, descarta a mais lenta', () => {
    const interactions = (count: number) =>
      Array.from({ length: count }, (_, index) => ({
        interactionId: index + 1,
        duration: index + 1,
      }))
    expect(inpOf(interactions(49))).toBe(49)
    expect(inpOf(interactions(50))).toBe(49)
    expect(inpOf(interactions(100))).toBe(98)
  })
})

describe('rate', () => {
  it('classifica pelos limites de "bom" e "ruim" do Web Vitals', () => {
    expect(rate('lcp', 2400)).toBe('bom')
    expect(rate('lcp', 2500)).toBe('bom')
    expect(rate('lcp', 3000)).toBe('melhorar')
    expect(rate('lcp', 4000)).toBe('melhorar')
    expect(rate('lcp', 4001)).toBe('ruim')
    expect(rate('inp', 200)).toBe('bom')
    expect(rate('inp', 201)).toBe('melhorar')
    expect(rate('inp', 501)).toBe('ruim')
    expect(rate('cls', 0.1)).toBe('bom')
    expect(rate('cls', 0.11)).toBe('melhorar')
    expect(rate('cls', 0.26)).toBe('ruim')
  })

  it('sem valor, não classifica', () => {
    expect(rate('lcp', null)).toBe('—')
  })
})

describe('formatMetrics', () => {
  const rows: VitalsSummary[] = [
    { page: '/pt', profile: 'mobile', runs: 5, fcp: 1200, lcp: 2400, cls: 0.0042, inp: 64 },
    { page: '/pt/sobre', profile: 'mobile', runs: 5, fcp: 900, lcp: null, cls: 0, inp: null },
  ]

  it('monta uma tabela em markdown com unidade e classificação', () => {
    const table = formatMetrics(rows)
    const lines = table.split('\n')
    expect(lines[0]).toBe('| Página | Perfil | Rodadas | FCP | LCP | CLS | INP |')
    expect(lines[1]).toBe('|---|---|---|---|---|---|---|')
    expect(lines[2]).toBe(
      '| /pt | mobile | 5 | 1200 ms | 2400 ms (bom) | 0,0042 (bom) | 64 ms (bom) |',
    )
  })

  it('valores ausentes viram traço', () => {
    expect(formatMetrics(rows).split('\n')[3]).toBe(
      '| /pt/sobre | mobile | 5 | 900 ms | — | 0,0000 (bom) | — |',
    )
  })
})
