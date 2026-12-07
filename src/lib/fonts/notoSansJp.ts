import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const SUBSET_CHARS = 'src/lib/fonts/noto-sans-jp.txt'
export const SUBSET_FONT = 'src/lib/fonts/NotoSansJP-subset.woff2'
export const SITE_ROOTS = ['src', 'content']

const JAPANESE =
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\u{3000}-\u{303f}\u{30fb}-\u{30fc}\u{ff01}-\u{ff9f}]/gu
const HAN_OR_KANA = /^[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]$/u
const ESCAPE = /\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|&#x([0-9a-fA-F]+);|&#([0-9]+);/g
const SOURCE = /\.(tsx?|json|css|mdx?)$/
const TEST = /\.test\.tsx?$/

export const japaneseCharsIn = (text: string): string[] => [...new Set(text.match(JAPANESE) ?? [])]

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return SOURCE.test(entry.name) && !TEST.test(entry.name) ? [path] : []
  })

const filesOf = (roots: string[]): string[] => roots.flatMap(sourceFiles)

export const japaneseCharsOfSite = (roots: string[] = SITE_ROOTS): string =>
  [...new Set(filesOf(roots).flatMap((path) => japaneseCharsIn(readFileSync(path, 'utf8'))))]
    .sort()
    .join('')

export const escapedJapaneseIn = (text: string): string[] =>
  [...text.matchAll(ESCAPE)]
    .filter(([, brace, short, hex, decimal]) => {
      const code = decimal ? Number(decimal) : Number.parseInt(brace ?? short ?? hex, 16)
      return code <= 0x10ffff && HAN_OR_KANA.test(String.fromCodePoint(code))
    })
    .map(([found]) => found)

export const escapedJapaneseOfSite = (roots: string[] = SITE_ROOTS): string[] =>
  filesOf(roots).flatMap((path) =>
    escapedJapaneseIn(readFileSync(path, 'utf8')).map((found) => `${path}: ${found}`),
  )
