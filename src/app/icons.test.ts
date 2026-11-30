import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../styles/parseTokens'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

describe('icon.svg', () => {
  const svg = existsSync('src/app/icon.svg') ? readFileSync('src/app/icon.svg', 'utf8') : ''
  const { dark, light } = readTokens()

  it('existe e é um SVG com viewBox quadrado', () => {
    expect(svg).toMatch(/<svg[^>]*viewBox="0 0 120 120"/)
  })

  it('o disco usa o laranja do token accent', () => {
    expect(svg).toMatch(new RegExp(`<circle[^>]*fill="${dark.accent}"`, 'i'))
  })

  it('as cores não mudam entre os temas, porque o ícone não tem tema', () => {
    expect(light.accent).toBe(dark.accent)
    expect(light['on-accent']).toBe(dark['on-accent'])
  })

  it('o sublinhado é preto, o on-accent do token', () => {
    expect(svg).toMatch(new RegExp(`<rect[^>]*fill="${dark['on-accent']}"`, 'i'))
  })

  it('o sublinhado fica dentro do disco', () => {
    const [, cy, r] = /<circle[^>]*cy="(\d+)"[^>]*r="(\d+)"/.exec(svg) ?? []
    const [, x, y, w, h] =
      /<rect[^>]*x="(\d+)"[^>]*y="(\d+)"[^>]*width="(\d+)"[^>]*height="(\d+)"/.exec(svg) ?? []
    const corner = Math.hypot(Number(x) - 60, Number(y) + Number(h) - Number(cy))
    expect(corner).toBeLessThan(Number(r))
    expect(Number(w)).toBeGreaterThan(0)
  })
})

describe('favicon.ico', () => {
  const ico = readFileSync('src/app/favicon.ico')

  it('é um ICO com os tamanhos 16, 32 e 48', () => {
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    const count = ico.readUInt16LE(4)
    const sizes = Array.from({ length: count }, (_, i) => ico.readUInt8(6 + i * 16) || 256)
    expect(sizes).toEqual([16, 32, 48])
  })

  it('cada imagem é um PNG dentro do ICO', () => {
    const count = ico.readUInt16LE(4)
    for (let i = 0; i < count; i += 1) {
      const size = ico.readUInt32LE(6 + i * 16 + 8)
      const offset = ico.readUInt32LE(6 + i * 16 + 12)
      expect(ico.subarray(offset, offset + 8).equals(PNG_SIGNATURE)).toBe(true)
      expect(offset + size).toBeLessThanOrEqual(ico.length)
    }
  })
})

describe('apple-icon.png', () => {
  it('é um PNG de 180 por 180', () => {
    const png = readFileSync('src/app/apple-icon.png')
    expect(png.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true)
    expect(png.readUInt32BE(16)).toBe(180)
    expect(png.readUInt32BE(20)).toBe(180)
  })
})

describe('metadados do layout', () => {
  it('não declara icons à mão, para o Next ligar os arquivos da pasta app', () => {
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    expect(layout).not.toMatch(/\bicons:\s*\{/)
  })
})
