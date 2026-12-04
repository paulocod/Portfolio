import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { readBrandColors } from '../lib/seo/brand'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const brand = readBrandColors()

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

const expectColor = (actual: number[], hex: string) => {
  const expected = rgb(hex)
  for (const [i, channel] of expected.entries()) {
    expect(Math.abs(actual[i] - channel)).toBeLessThanOrEqual(2)
  }
}

const inspect = async (input: Buffer) => {
  const { data, info } = await sharp(input)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const pixel = (x: number, y: number) => {
    const at = (Math.round(y) * info.width + Math.round(x)) * info.channels
    return [data[at], data[at + 1], data[at + 2]]
  }
  const counts = new Map<string, number>()
  for (let at = 0; at < data.length; at += info.channels) {
    const key = [data[at], data[at + 1], data[at + 2]]
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const topTwo = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key]) => `#${key}`)
  const meta = await sharp(input).metadata()
  return { width: info.width, height: info.height, pixel, topTwo, hasAlpha: meta.hasAlpha }
}

const expectBrandIcon = async (input: Buffer, size: number) => {
  const icon = await inspect(input)
  expect([icon.width, icon.height]).toEqual([size, size])
  expectColor(icon.pixel(0, 0), brand.background)
  expectColor(icon.pixel(size - 1, size - 1), brand.background)
  expectColor(icon.pixel(size / 2, size / 2), brand.accent)
  expect(icon.topTwo.sort()).toEqual([brand.accent, brand.background].sort())
}

describe('icon.svg', () => {
  const svg = existsSync('src/app/icon.svg') ? readFileSync('src/app/icon.svg', 'utf8') : ''

  it('é um SVG quadrado com o fundo escuro do tema ocupando tudo', () => {
    expect(svg).toMatch(/<svg[^>]*viewBox="0 0 120 120"/)
    expect(svg).toMatch(
      new RegExp(`<rect width="120" height="120" fill="${brand.background}"`, 'i'),
    )
  })

  it('o sol usa o laranja do tema escuro', () => {
    expect(svg).toMatch(new RegExp(`<circle[^>]*fill="${brand.accent}"`, 'i'))
  })

  it('a faixa do sol usa o fundo do tema escuro', () => {
    expect(svg).toMatch(new RegExp(`<rect x="30" y="86"[^>]*fill="${brand.background}"`, 'i'))
  })

  it('renderizado, tem o fundo nas bordas e o sol no centro', async () => {
    await expectBrandIcon(await sharp(Buffer.from(svg)).resize(120, 120).png().toBuffer(), 120)
  })

  it('a faixa fica dentro do sol, com o sol em volta dela e o fundo em volta do sol', async () => {
    const icon = await inspect(await sharp(Buffer.from(svg)).resize(120, 120).png().toBuffer())
    expectColor(icon.pixel(60, 82), brand.background)
    for (const [x, y] of [
      [36, 82],
      [84, 82],
      [60, 76],
      [60, 90],
    ]) {
      expectColor(icon.pixel(x, y), brand.accent)
    }
    for (const [x, y] of [
      [60, 16],
      [60, 104],
      [16, 60],
      [104, 60],
    ]) {
      expectColor(icon.pixel(x, y), brand.background)
    }
  })
})

describe('favicon.ico', () => {
  const ico = readFileSync('src/app/favicon.ico')
  const count = ico.readUInt16LE(4)
  const entries = Array.from({ length: count }, (_, i) => {
    const base = 6 + i * 16
    const size = ico.readUInt32LE(base + 8)
    const offset = ico.readUInt32LE(base + 12)
    return { side: ico.readUInt8(base) || 256, image: ico.subarray(offset, offset + size) }
  })

  it('é um ICO com os tamanhos 16, 32 e 48', () => {
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    expect(entries.map((entry) => entry.side)).toEqual([16, 32, 48])
  })

  it('cada imagem é um PNG do tamanho declarado', async () => {
    for (const entry of entries) {
      expect(entry.image.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true)
      const meta = await sharp(entry.image).metadata()
      expect([meta.width, meta.height]).toEqual([entry.side, entry.side])
    }
  })

  it('cada quadro PNG é RGBA de 8 bits, que o decodificador de ICO do Next exige', () => {
    for (const entry of entries) {
      expect(entry.image.subarray(12, 16).toString('ascii')).toBe('IHDR')
      expect({ side: entry.side, bitDepth: entry.image.readUInt8(24) }).toEqual({
        side: entry.side,
        bitDepth: 8,
      })
      expect({ side: entry.side, colorType: entry.image.readUInt8(25) }).toEqual({
        side: entry.side,
        colorType: 6,
      })
    }
  })

  it('o de 32 tem o fundo e o sol do tema escuro', async () => {
    const entry = entries.find((item) => item.side === 32)
    expect(entry).toBeDefined()
    await expectBrandIcon(entry?.image ?? Buffer.alloc(0), 32)
  })
})

describe('apple-icon.png', () => {
  const png = readFileSync('src/app/apple-icon.png')

  it('é um PNG opaco de 180 por 180 com o fundo e o sol do tema escuro', async () => {
    expect(png.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true)
    expect((await inspect(png)).hasAlpha).toBe(false)
    await expectBrandIcon(png, 180)
  })
})

describe('ícones de instalação', () => {
  for (const size of [192, 512]) {
    it(`public/icon-${size}.png é um PNG opaco de ${size} com o fundo e o sol`, async () => {
      const path = `public/icon-${size}.png`
      expect(existsSync(path)).toBe(true)
      const png = readFileSync(path)
      expect(png.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true)
      expect((await inspect(png)).hasAlpha).toBe(false)
      await expectBrandIcon(png, size)
    })
  }
})

describe('metadados do layout', () => {
  it('não declara icons à mão, para o Next ligar os arquivos da pasta app', () => {
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    expect(layout).not.toMatch(/\bicons:\s*\{/)
  })
})
