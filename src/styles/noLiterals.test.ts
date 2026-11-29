import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = 'src'
const TOKENS = 'src/styles/tokens.css'
const LEGACY = ['src/app/[locale]/globals.css']

const SOURCE = /\.(ts|tsx|css)$/
const TEST = /\.test\.(ts|tsx)$/

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files(ROOT)
  .map((path) => relative('.', path).split(sep).join('/'))
  .filter((path) => SOURCE.test(path) && !TEST.test(path) && path !== TOKENS)

const LITERALS: [string, RegExp][] = [
  [
    'cor hexadecimal',
    /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/,
  ],
  ['cor funcional', /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i],
  ['família de fonte', /\bfont-family\s*:|\bfontFamily\s*:/],
]

describe('cor e fonte vêm só dos tokens', () => {
  it.each(LITERALS)('nenhum arquivo usa %s literal', (_label, pattern) => {
    const offenders = sources
      .filter((path) => !LEGACY.includes(path))
      .filter((path) => pattern.test(readFileSync(path, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('a lista de legados só tem arquivos que ainda existem', () => {
    for (const path of LEGACY) expect(existsSync(path), path).toBe(true)
  })
})
