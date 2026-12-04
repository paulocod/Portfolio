import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = 'src'
const TOKENS = 'src/styles/tokens.css'

const SATORI_FONT_FAMILY = ['src/lib/seo/ogImage.tsx']
const RESET = 'src/styles/reset.css'
const RESET_ALLOWED = [
  'border-color: #e5e7eb;',
  'color: #9ca3af;',
  'font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";',
  'font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;',
  'font-family: inherit;',
]

const withoutResetAllowed = (content: string): string =>
  RESET_ALLOWED.reduce(
    (text, declaration) => text.split(declaration).join(''),
    content.replace(/\s+/g, ' '),
  )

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

const UTILITY =
  'bg|text|border|ring|outline|fill|stroke|from|via|to|divide|shadow|accent|decoration|caret|placeholder'
const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const NAMED = 'white|black|red|orange|blue|green|gray|grey|yellow|purple|pink'

const LITERALS: [string, RegExp][] = [
  [
    'cor hexadecimal',
    /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/,
  ],
  ['cor funcional', /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i],
  [
    'cor da paleta do Tailwind',
    new RegExp(
      `\\b(?:${UTILITY})-(?:${PALETTE})-(?:50|100|200|300|400|500|600|700|800|900|950)\\b`,
    ),
  ],
  ['cor branca ou preta do Tailwind', new RegExp(`\\b(?:${UTILITY})-(?:white|black)\\b`)],
  [
    'cor por nome',
    new RegExp(
      `\\b(?:color|background|backgroundColor|borderColor|fill|stroke)\\s*[:=]\\s*['"](?:${NAMED})['"]`,
    ),
  ],
  ['família de fonte', /\bfont-family\s*:(?!\s*var\()|\bfontFamily\b\s*[:=]/],
  ['fonte abreviada', /(?<![\w-])font\s*:\s*[^;{}]*\d(?:px|r?em|pt)\b/],
  ['fonte do Tailwind', /(?<![-\w])font-(?:sans|serif|mono)\b/],
]

const contentOf = (path: string): string => {
  const content = readFileSync(path, 'utf8')
  return path === RESET ? withoutResetAllowed(content) : content
}

const matches = (path: string): string[] => {
  const content = contentOf(path)
  return LITERALS.filter(([, pattern]) => pattern.test(content)).map(([label]) => label)
}

describe('cor e fonte vêm só dos tokens', () => {
  it.each(LITERALS)('nenhum arquivo usa %s', (_label, pattern) => {
    const offenders = sources
      .filter((path) => _label !== 'família de fonte' || !SATORI_FONT_FAMILY.includes(path))
      .filter((path) => pattern.test(contentOf(path)))
    expect(offenders).toEqual([])
  })

  it('a imagem de compartilhamento só dispensa a família de fonte, que o next/og exige por nome', () => {
    for (const path of SATORI_FONT_FAMILY)
      expect(matches(path).filter((label) => label !== 'família de fonte')).toEqual([])
  })

  it('o reset copiado do preflight só dispensa as duas cores e as duas pilhas de fonte padrão dele', () => {
    const content = readFileSync(RESET, 'utf8').replace(/\s+/g, ' ')
    for (const declaration of RESET_ALLOWED) expect(content).toContain(declaration)
    expect(matches(RESET)).toEqual([])
  })

  it('um literal novo no reset não passa pela dispensa', () => {
    expect(withoutResetAllowed('q { color: #123456; font-family: Arial; }')).toMatch(
      /#123456.*font-family: Arial/,
    )
  })
})

describe('largura da borda de controle vem do token', () => {
  const LITERAL_WIDTH = /\b\d+px\s+(?:solid|dashed|dotted)\s+var\(--border\)/

  it('nenhuma regra com --border escreve a largura solta', () => {
    const offenders = sources
      .filter((path) => path.endsWith('.css'))
      .filter((path) => LITERAL_WIDTH.test(readFileSync(path, 'utf8')))
    expect(offenders).toEqual([])
  })
})
