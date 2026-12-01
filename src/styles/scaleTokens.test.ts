import { describe, expect, it } from 'vitest'
import { readTokens } from './parseTokens'

const { base, dark, light } = readTokens()

const px = (name: string): number => {
  const raw = base[name]
  if (!raw) throw new Error(`token --${name} ausente`)
  const match = /^(\d+)px$/.exec(raw)
  if (!match) throw new Error(`--${name} não está em px: ${raw}`)
  return Number(match[1])
}

describe('escala de espaço', () => {
  const SPACE = [4, 8, 16, 24, 32, 48, 64, 96, 128, 160]

  it.each(SPACE.map((value, index) => [`space-${index + 1}`, value] as const))(
    '--%s vale %ipx',
    (name, value) => {
      expect(px(name)).toBe(value)
    },
  )

  it('só tem valores múltiplos de 4', () => {
    for (const name of Object.keys(base).filter((key) => key.startsWith('space-'))) {
      expect(px(name) % 4, `--${name}`).toBe(0)
    }
  })

  it('não define degraus além dos dez do design', () => {
    expect(Object.keys(base).filter((key) => key.startsWith('space-'))).toHaveLength(SPACE.length)
  })
})

describe('raio', () => {
  it('é reto, exceto círculo e pílula', () => {
    expect(base['radius-0']).toBe('0')
    expect(base['radius-full']).toBe('999px')
  })
})

describe('elevação por sombra dura', () => {
  it.each([
    ['shadow-1', '3px 3px 0 var(--shadow)'],
    ['shadow-2', '6px 6px 0 var(--shadow)'],
    ['shadow-3', '10px 10px 0 var(--shadow)'],
  ])('--%s é %s', (name, expected) => {
    expect(base[name]).toBe(expected)
  })

  it('nenhuma sombra tem desfoque', () => {
    for (const [name, value] of Object.entries(base).filter(([key]) => key.startsWith('shadow-'))) {
      expect(value, `--${name}`).toMatch(/^\d+px \d+px 0 /)
    }
  })
})

describe('borda e brilho do destaque', () => {
  it('--bw é a borda de 2px', () => {
    expect(base.bw).toBe('2px')
  })

  it('o brilho do destaque deriva do --accent de cada tema e o apagado é transparente', () => {
    expect(base['accent-glow']).toBeUndefined()
    expect(dark['accent-glow']).toBe('color-mix(in srgb, var(--accent) 55%, transparent)')
    expect(light['accent-glow']).toBe('color-mix(in srgb, var(--accent) 45%, transparent)')
    expect(base['accent-clear']).toBe('transparent')
  })
})

describe('breakpoints', () => {
  it.each([
    ['bp-mobile', 390],
    ['bp-tablet', 768],
    ['bp-laptop', 1024],
    ['bp-desktop', 1440],
  ])('--%s vale %ipx', (name, value) => {
    expect(px(name)).toBe(value)
  })
})
