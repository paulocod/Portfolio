import { brotliDecompressSync } from 'node:zlib'

const HEADER_SIZE = 48
const ARBITRARY_TAG = 0x3f
const CMAP_INDEX = 0
const GLYF_INDEX = 10
const LOCA_INDEX = 11

type Entry = { tag: string; length: number }

const readBase128 = (data: Buffer, start: number) => {
  let value = 0
  let offset = start
  for (let i = 0; i < 5; i++) {
    const byte = data[offset++]
    value = value * 128 + (byte & 0x7f)
    if ((byte & 0x80) === 0) return { value, offset }
  }
  throw new Error('UIntBase128 inválido')
}

const tagOf = (index: number) =>
  index === CMAP_INDEX ? 'cmap' : index === GLYF_INDEX ? 'glyf' : index === LOCA_INDEX ? 'loca' : ''

const readDirectory = (data: Buffer) => {
  if (data.toString('latin1', 0, 4) !== 'wOF2') throw new Error('não é woff2')
  if (data.toString('latin1', 4, 8) === 'ttcf') throw new Error('coleção não suportada')
  const numTables = data.readUInt16BE(12)
  const compressedSize = data.readUInt32BE(20)
  const entries: Entry[] = []
  let offset = HEADER_SIZE
  for (let i = 0; i < numTables; i++) {
    const flags = data[offset++]
    const index = flags & ARBITRARY_TAG
    let tag = tagOf(index)
    if (index === ARBITRARY_TAG) {
      tag = data.toString('latin1', offset, offset + 4)
      offset += 4
    }
    const original = readBase128(data, offset)
    offset = original.offset
    const version = (flags >> 6) & 3
    const glyfOrLoca = tag === 'glyf' || tag === 'loca'
    let length = original.value
    if (glyfOrLoca ? version === 0 : version !== 0) {
      const transformed = readBase128(data, offset)
      offset = transformed.offset
      length = transformed.value
    }
    entries.push({ tag, length })
  }
  return { entries, tables: brotliDecompressSync(data.subarray(offset, offset + compressedSize)) }
}

const format4 = (cmap: Buffer, at: number, codepoints: Set<number>) => {
  const segments = cmap.readUInt16BE(at + 6) / 2
  const ends = at + 14
  const starts = ends + segments * 2 + 2
  const deltas = starts + segments * 2
  const ranges = deltas + segments * 2
  for (let i = 0; i < segments; i++) {
    const end = cmap.readUInt16BE(ends + i * 2)
    const start = cmap.readUInt16BE(starts + i * 2)
    const delta = cmap.readUInt16BE(deltas + i * 2)
    const range = cmap.readUInt16BE(ranges + i * 2)
    for (let code = start; code <= end && code !== 0xffff; code++) {
      const raw =
        range === 0 ? code : cmap.readUInt16BE(ranges + i * 2 + range + (code - start) * 2)
      const glyph = range !== 0 && raw === 0 ? 0 : (raw + delta) & 0xffff
      if (glyph !== 0) codepoints.add(code)
    }
  }
}

const format12 = (cmap: Buffer, at: number, codepoints: Set<number>) => {
  const groups = cmap.readUInt32BE(at + 12)
  for (let i = 0; i < groups; i++) {
    const group = at + 16 + i * 12
    const start = cmap.readUInt32BE(group)
    const end = cmap.readUInt32BE(group + 4)
    const glyph = cmap.readUInt32BE(group + 8)
    for (let code = start; code <= end; code++)
      if (glyph + (code - start) !== 0) codepoints.add(code)
  }
}

export const woff2Codepoints = (data: Buffer): Set<number> => {
  const { entries, tables } = readDirectory(data)
  let offset = 0
  let cmap: Buffer | undefined
  for (const entry of entries) {
    if (entry.tag === 'cmap') cmap = tables.subarray(offset, offset + entry.length)
    offset += entry.length
  }
  if (!cmap) throw new Error('woff2 sem cmap')
  const codepoints = new Set<number>()
  const count = cmap.readUInt16BE(2)
  for (let i = 0; i < count; i++) {
    const record = 4 + i * 8
    const platform = cmap.readUInt16BE(record)
    const encoding = cmap.readUInt16BE(record + 2)
    if (platform !== 3 && platform !== 0) continue
    const at = cmap.readUInt32BE(record + 4)
    const format = cmap.readUInt16BE(at)
    if (format === 4 && (platform === 0 || encoding === 1)) format4(cmap, at, codepoints)
    if (format === 12) format12(cmap, at, codepoints)
  }
  return codepoints
}
