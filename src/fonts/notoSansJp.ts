import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const SUBSET_CHARS = 'src/fonts/noto-sans-jp.txt'
export const SUBSET_FONT = 'src/fonts/NotoSansJP-subset.woff2'

const JAPANESE =
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\u{3000}-\u{303f}\u{30fb}-\u{30fc}\u{ff01}-\u{ff9f}]/gu
const SOURCE = /\.(tsx?|json|css|mdx?)$/
const TEST = /\.test\.tsx?$/

export const japaneseCharsIn = (text: string): string[] => [...new Set(text.match(JAPANESE) ?? [])]

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return SOURCE.test(entry.name) && !TEST.test(entry.name) ? [path] : []
  })

export const japaneseCharsOfSite = (root = 'src'): string =>
  [...new Set(sourceFiles(root).flatMap((path) => japaneseCharsIn(readFileSync(path, 'utf8'))))]
    .sort()
    .join('')
