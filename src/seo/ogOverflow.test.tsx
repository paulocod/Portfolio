import { inflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import type { OgCardData } from './ogCard'
import { renderOgImage } from './ogImage'

type Pixels = { width: number; height: number; at: (x: number, y: number) => number[] }

const decode = (png: Buffer): Pixels => {
  const width = png.readUInt32BE(16)
  const height = png.readUInt32BE(20)
  const chunks: Buffer[] = []
  for (let offset = 8; offset < png.length; ) {
    const length = png.readUInt32BE(offset)
    const type = png.toString('ascii', offset + 4, offset + 8)
    if (type === 'IDAT') chunks.push(png.subarray(offset + 8, offset + 8 + length))
    offset += length + 12
  }
  const raw = inflateSync(Buffer.concat(chunks))
  const stride = width * 4
  const out = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x += 1) {
      const value = raw[y * (stride + 1) + 1 + x]
      const left = x >= 4 ? out[y * stride + x - 4] : 0
      const up = y > 0 ? out[(y - 1) * stride + x] : 0
      const corner = x >= 4 && y > 0 ? out[(y - 1) * stride + x - 4] : 0
      const p = left + up - corner
      const paeth =
        Math.abs(p - left) <= Math.abs(p - up) && Math.abs(p - left) <= Math.abs(p - corner)
          ? left
          : Math.abs(p - up) <= Math.abs(p - corner)
            ? up
            : corner
      const predictor = [0, left, up, (left + up) >> 1, paeth][filter]
      out[y * stride + x] = (value + predictor) & 0xff
    }
  }
  return {
    width,
    height,
    at: (x, y) => [...out.subarray(y * stride + x * 4, y * stride + x * 4 + 3)],
  }
}

const render = async (card: OgCardData) =>
  decode(Buffer.from(await (await renderOgImage(card)).arrayBuffer()))

const textInside = (image: Pixels, [x0, x1]: [number, number], [y0, y1]: [number, number]) => {
  for (let y = y0; y < y1; y += 1)
    for (let x = x0; x < x1; x += 1) {
      const [r, g, b] = image.at(x, y)
      if (0.2126 * r + 0.7152 * g + 0.0722 * b > 120) return true
    }
  return false
}

const card = (headline: string, lead: string): OgCardData => ({
  variant: 'post',
  brand: 'Paulo Campos',
  headline,
  lead,
  tag: 'artigo',
  meta: ['Backend · 8 min', '· exemplo.dev'],
})

const LONG =
  'Como desenhar filas, retentativas e idempotência para pagamentos que nunca cobram duas vezes, mesmo com falhas de rede'

describe('texto da imagem dentro do espaço dele', () => {
  it.each([
    [
      'título de 120 caracteres e resumo longo',
      LONG.padEnd(120, ' x'),
      `${LONG}. ${LONG}. ${LONG}.`,
    ],
    ['palavra longa sem espaço', 'Supercalifragilisticexpialidocious'.repeat(4), 'a'.repeat(200)],
  ])('%s não atravessa a cena nem desce até o rodapé', async (_name, headline, lead) => {
    const image = await render(card(headline, lead))
    expect(textInside(image, [668, 684], [140, 520])).toBe(false)
    expect(textInside(image, [64, 660], [480, 540])).toBe(false)
  })

  it('o detector enxerga texto onde ele existe', async () => {
    const image = await render(card('Curto', 'Resumo curto.'))
    expect(textInside(image, [64, 660], [60, 90])).toBe(true)
  })
})
