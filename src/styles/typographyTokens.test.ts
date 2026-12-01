import { describe, expect, it } from 'vitest'
import { readTokens } from './parseTokens'

const { base } = readTokens()

const MIN_VIEWPORT = 390
const MAX_VIEWPORT = 1440

interface Style {
  name: string
  min: number
  max: number
  leading: string
  weight: string
  tracking: string
}

const SCALE: Style[] = [
  { name: 'display-xl', min: 72, max: 170, leading: '0.86', weight: '700', tracking: '-0.05em' },
  { name: 'display-l', min: 52, max: 150, leading: '0.9', weight: '700', tracking: '-0.04em' },
  { name: 'h1', min: 44, max: 64, leading: '0.95', weight: '700', tracking: '-0.03em' },
  { name: 'h2', min: 28, max: 44, leading: '1.05', weight: '700', tracking: '-0.02em' },
  { name: 'h3', min: 20, max: 26, leading: '1.15', weight: '500', tracking: '-0.01em' },
  { name: 'body-l', min: 17, max: 19, leading: '1.5', weight: '400', tracking: '0' },
  { name: 'body', min: 15, max: 16, leading: '1.55', weight: '400', tracking: '0' },
  { name: 'label', min: 11, max: 12, leading: '1.4', weight: '700', tracking: '0.08em' },
  { name: 'caption', min: 11, max: 11, leading: '1.4', weight: '400', tracking: '0.04em' },
]

const ROOT_PX = 16

const CLAMP =
  /^clamp\(([\d.]+)rem, calc\(([\d.]+)rem \+ (\d+) \* \(\(100vw - 390px\) \/ 1050\)\), ([\d.]+)rem\)$/

const sizeAt = (value: string, viewport: number, rootPx = ROOT_PX): number => {
  const fixed = /^([\d.]+)rem$/.exec(value)
  if (fixed) return Number(fixed[1]) * rootPx
  const match = CLAMP.exec(value)
  if (!match) throw new Error(`tamanho fora do formato fluido em rem: ${value}`)
  const [min, start, slope, max] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
  ]
  const raw = start * rootPx + slope * ((viewport - MIN_VIEWPORT) / (MAX_VIEWPORT - MIN_VIEWPORT))
  return Math.min(max * rootPx, Math.max(min * rootPx, raw))
}

describe('escala tipográfica fluida', () => {
  it.each(SCALE)('--fs-$name vai de $min a $max px entre 390 e 1440', ({ name, min, max }) => {
    const value = base[`fs-${name}`]
    expect(value, `--fs-${name}`).toBeDefined()
    expect(sizeAt(value, MIN_VIEWPORT)).toBe(min)
    expect(sizeAt(value, MAX_VIEWPORT)).toBe(max)
  })

  it.each(SCALE.filter(({ min, max }) => min !== max))('--fs-$name usa clamp()', ({ name }) => {
    expect(base[`fs-${name}`]).toMatch(/^clamp\(/)
  })

  it.each(SCALE.filter(({ min, max }) => min !== max))(
    '--fs-$name cresce sem saltos entre 390 e 1440',
    ({ name }) => {
      const value = base[`fs-${name}`]
      let previous = sizeAt(value, MIN_VIEWPORT)
      for (let viewport = MIN_VIEWPORT + 10; viewport <= MAX_VIEWPORT; viewport += 10) {
        const current = sizeAt(value, viewport)
        expect(current).toBeGreaterThanOrEqual(previous)
        previous = current
      }
    },
  )

  it.each(SCALE)(
    '--lh, --fw e --ls de $name seguem o design',
    ({ name, leading, weight, tracking }) => {
      expect(base[`lh-${name}`]).toBe(leading)
      expect(base[`fw-${name}`]).toBe(weight)
      expect(base[`ls-${name}`]).toBe(tracking)
    },
  )

  it.each(SCALE)(
    '--fs-$name fica em $min px abaixo de 390 e em $max px acima de 1440',
    ({ name, min, max }) => {
      const value = base[`fs-${name}`]
      expect(sizeAt(value, 320)).toBe(min)
      expect(sizeAt(value, 2560)).toBe(max)
    },
  )

  it('os limites crescem com o tamanho de fonte do navegador', () => {
    const value = base['fs-h1']
    expect(sizeAt(value, MIN_VIEWPORT, 20)).toBe(55)
    expect(sizeAt(value, 2560, 20)).toBe(80)
  })

  it('nenhum tamanho de fonte usa px', () => {
    for (const [name, value] of Object.entries(base).filter(([key]) => key.startsWith('fs-'))) {
      expect(value, `--${name}`).not.toMatch(/\bpx\b(?!\))/)
    }
  })

  it('não passa de 1440 nem desce de 390', () => {
    const value = base['fs-display-xl']
    expect(sizeAt(value, 2560)).toBe(170)
    expect(sizeAt(value, 320)).toBe(72)
  })
})

describe('famílias de fonte', () => {
  it.each([
    ['font-display', 'space-grotesk'],
    ['font-mono', 'space-mono'],
    ['font-body', 'inter'],
    ['font-jp', 'noto-sans-jp'],
  ])('--%s aponta para a variável de %s com fallback', (name, family) => {
    expect(base[name]).toMatch(new RegExp(`^var\\(--font-${family}\\), `))
  })
})

describe('texto de botão e de campo', () => {
  it('--fs-sm vale 14px, em rem', () => {
    expect(base['fs-sm']).toBe('0.875rem')
    expect(sizeAt(base['fs-sm'], MIN_VIEWPORT)).toBe(14)
    expect(sizeAt(base['fs-sm'], MAX_VIEWPORT)).toBe(14)
  })

  it('--fs-button usa o --fs-sm', () => {
    expect(base['fs-button']).toBe('var(--fs-sm)')
  })

  it('--ls-button vale 0,06em', () => {
    expect(base['ls-button']).toBe('0.06em')
  })
})

describe('corpo de leitura de artigo', () => {
  it('--fs-reading vai de 17 a 20 px entre 390 e 1440, em rem', () => {
    const value = base['fs-reading']
    expect(value).toMatch(/^clamp\(/)
    expect(sizeAt(value, MIN_VIEWPORT)).toBe(17)
    expect(sizeAt(value, MAX_VIEWPORT)).toBe(20)
    expect(sizeAt(value, 320)).toBe(17)
    expect(sizeAt(value, 2560)).toBe(20)
  })

  it('--lh-reading é 1,75', () => {
    expect(base['lh-reading']).toBe('1.75')
  })

  it('--measure-reading limita a coluna a 740 px', () => {
    expect(base['measure-reading']).toBe('740px')
  })
})
