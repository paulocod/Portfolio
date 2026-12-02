import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { readTokens } from '../src/styles/parseTokens.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const { base, dark } = readTokens(join(root, 'src/styles/tokens.css'))
const tokens = { ...base, ...dark }
const background = tokens.bg
const accent = tokens.accent

const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">',
  '<title>Paulo Campos</title>',
  `<rect width="120" height="120" fill="${background}"/>`,
  '<g transform="translate(16.8 16.8) scale(0.72)">',
  `<circle cx="60" cy="60" r="56" fill="${accent}"/>`,
  `<rect x="30" y="86" width="60" height="10" fill="${background}"/>`,
  '</g>',
  '</svg>',
  '',
].join('')

const raster = (size) =>
  sharp(Buffer.from(svg), { density: 72 * Math.ceil(size / 120) * 4 }).resize(size, size)

const png = (size) => raster(size).removeAlpha().png({ compressionLevel: 9 }).toBuffer()

const rgbaPng = (size) =>
  raster(size).ensureAlpha().png({ compressionLevel: 9, palette: false }).toBuffer()

const ico = (images) => {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = 6 + images.length * 16
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size >= 256 ? 0 : size, 0)
    entry.writeUInt8(size >= 256 ? 0 : size, 1)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += data.length
    return entry
  })
  return Buffer.concat([header, ...entries, ...images.map(({ data }) => data)])
}

writeFileSync(join(root, 'src/app/icon.svg'), svg)
const faviconSizes = [16, 32, 48]
const favicon = await Promise.all(
  faviconSizes.map(async (size) => ({ size, data: await rgbaPng(size) })),
)
writeFileSync(join(root, 'src/app/favicon.ico'), ico(favicon))
writeFileSync(join(root, 'src/app/apple-icon.png'), await png(180))
for (const size of [192, 512]) writeFileSync(join(root, `public/icon-${size}.png`), await png(size))
