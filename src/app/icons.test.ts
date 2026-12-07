import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { readBrandColors } from '@/lib/seo/brand'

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

const rgba = async (input: Buffer) => {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return (x: number, y: number) => {
    const at = (Math.round(y) * info.width + Math.round(x)) * 4
    return { color: [data[at], data[at + 1], data[at + 2]], alpha: data[at + 3] }
  }
}

const expectBallOnly = async (input: Buffer, size: number) => {
  const pixel = await rgba(input)
  expect(pixel(0, 0).alpha).toBe(0)
  expect(pixel(size - 1, 0).alpha).toBe(0)
  expect(pixel(0, size - 1).alpha).toBe(0)
  expect(pixel(size - 1, size - 1).alpha).toBe(0)
  const center = pixel(size / 2, size / 2)
  expect(center.alpha).toBe(255)
  expectColor(center.color, brand.accent)
}

const expectUnderscore = async (input: Buffer, size: number) => {
  const pixel = await rgba(input)
  const mark = pixel(size / 2, (size * 90) / 120)
  expect(mark.alpha).toBe(255)
  expectColor(mark.color, brand.background)
}

describe('icon.svg', () => {
  const svg = existsSync('src/app/icon.svg') ? readFileSync('src/app/icon.svg', 'utf8') : ''

  it('renderizado, é só a bola laranja: os cantos são transparentes e o centro é o sol', async () => {
    await expectBallOnly(await sharp(Buffer.from(svg)).resize(120, 120).png().toBuffer(), 120)
  })

  it('o sublinhado escuro continua dentro da bola', async () => {
    await expectUnderscore(await sharp(Buffer.from(svg)).resize(120, 120).png().toBuffer(), 120)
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

  it('cada tamanho é só a bola laranja, com os cantos transparentes', async () => {
    for (const entry of entries) await expectBallOnly(entry.image, entry.side)
  })

  it('o de 32 e o de 48 mostram o sublinhado escuro dentro da bola', async () => {
    for (const side of [32, 48]) {
      const entry = entries.find((item) => item.side === side)
      expect(entry).toBeDefined()
      await expectUnderscore(entry?.image ?? Buffer.alloc(0), side)
    }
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
