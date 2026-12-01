import { describe, expect, it } from 'vitest'
import { readTokens } from './parseTokens'

const { base, dark, light } = readTokens()

const TONES = ['graphite', 'orange', 'offwhite', 'platform'] as const

const FACES = ['top', 'left', 'right'] as const

const SINGLES = [
  'iso-platform-stroke',
  'iso-ink',
  'iso-sun',
  'iso-screen',
  'iso-screen-line-on',
  'iso-screen-line-off',
]

const NAMES = [...TONES.flatMap((tone) => FACES.map((face) => `iso-${tone}-${face}`)), ...SINGLES]

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('tokens da cena isométrica', () => {
  it.each(NAMES)('declara --%s como cor hexadecimal de seis dígitos', (name) => {
    expect(base[name], name).toMatch(/^#[0-9a-fA-F]{6}$/)
  })

  it('a cena tem as mesmas cores nos dois temas: nenhum token iso- muda por tema', () => {
    expect(Object.keys(dark).filter((name) => name.startsWith('iso-'))).toEqual([])
    expect(Object.keys(light).filter((name) => name.startsWith('iso-'))).toEqual([])
  })

  it('não há token iso- sem uso previsto', () => {
    const declared = Object.keys(base).filter((name) => name.startsWith('iso-'))
    expect([...declared].sort()).toEqual([...NAMES].sort())
  })

  it.each(TONES)(
    'o tom %s segue a luz: topo mais claro que a face esquerda, e esta mais clara que a direita',
    (tone) => {
      const top = luminance(base[`iso-${tone}-top`])
      const left = luminance(base[`iso-${tone}-left`])
      const right = luminance(base[`iso-${tone}-right`])
      expect(top).toBeGreaterThan(left)
      expect(left).toBeGreaterThan(right)
    },
  )

  it('o laranja e o sol da cena são o accent do tema escuro, e a cena não muda no claro', () => {
    expect(base['iso-orange-top'].toLowerCase()).toBe(dark.accent.toLowerCase())
    expect(base['iso-sun'].toLowerCase()).toBe(dark.accent.toLowerCase())
    expect(base['iso-screen-line-on'].toLowerCase()).toBe(dark.accent.toLowerCase())
  })

  it('nenhum par de faces da mesma cor tem o mesmo valor: o sombreado não se apaga', () => {
    for (const tone of TONES) {
      const faces = FACES.map((face) => base[`iso-${tone}-${face}`].toLowerCase())
      expect(new Set(faces).size, tone).toBe(FACES.length)
    }
  })

  it('o traço da cena e a tela são o fundo do tema escuro', () => {
    expect(base['iso-ink'].toLowerCase()).toBe(dark.bg.toLowerCase())
    expect(base['iso-screen'].toLowerCase()).toBe(dark.bg.toLowerCase())
    expect(base['iso-screen-line-off'].toLowerCase()).toBe(dark.bg.toLowerCase())
  })

  it('o off-white da cena é o texto do tema escuro', () => {
    expect(base['iso-offwhite-top'].toLowerCase()).toBe(dark.text.toLowerCase())
  })

  it('a plataforma usa os tons de superfície do tema escuro', () => {
    expect(base['iso-platform-top'].toLowerCase()).toBe(dark.elevated.toLowerCase())
    expect(base['iso-platform-right'].toLowerCase()).toBe(dark.surface.toLowerCase())
    expect(base['iso-platform-stroke'].toLowerCase()).toBe(dark.divider.toLowerCase())
  })
})
