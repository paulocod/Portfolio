import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SUBSET_FONT } from '../lib/fonts/notoSansJp'
import { readTokens } from './parseTokens'

const LAYOUT = 'src/app/[locale]/layout.tsx'
const layout = readFileSync(LAYOUT, 'utf8')
const fonts = readFileSync('src/components/layout/fonts.ts', 'utf8')
const glitch = readFileSync('src/features/notfound/rubik.ts', 'utf8')
const notfoundCss = readFileSync('src/features/notfound/notfound.css', 'utf8')
const layoutCss = readFileSync('src/components/layout/layout.css', 'utf8')
const { base } = readTokens()

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const cssFiles = files('src').filter((path) => path.endsWith('.css'))

const notoBlock = () => /const notoSansJp = localFont\(\{([\s\S]*?)\n\}\)/.exec(fonts)?.[1] ?? ''

const fontVariables = Object.entries(base)
  .filter(([name]) => name.startsWith('font-') && name !== 'font-glitch')
  .map(([, value]) => /var\((--font-[\w-]+)\)/.exec(value)?.[1])
  .filter((name): name is string => Boolean(name))

describe('layout carrega os tokens', () => {
  it('importa o tokens.css', () => {
    expect(layout).toMatch(/import ['"][^'"]*styles\/tokens\.css['"]/)
  })

  it('há quatro famílias de fonte nos tokens', () => {
    expect(fontVariables).toHaveLength(4)
  })

  it.each(fontVariables)('declara %s por next/font', (variable) => {
    expect(fonts).toContain(`variable: '${variable}'`)
  })

  it('aplica as variáveis de fonte no elemento html', () => {
    const opening = layout.slice(layout.indexOf('<html'), layout.indexOf('<body'))
    expect(opening).toContain('className={fontVariableClasses}')
    expect(fonts.match(/\.variable/g)).toHaveLength(1)
    expect(fonts.match(/variable: '--font-/g)).toHaveLength(fontVariables.length)
  })

  it('as três fontes do design são declaradas com a variável de cada uma', () => {
    const declared = fonts.match(/variable: '--font-(?:space-grotesk|space-mono|inter)'/g) ?? []
    expect(declared).toHaveLength(3)
  })

  it('a Noto Sans JP vem do subset local, sem next/font/google', () => {
    expect(fonts).toContain("import localFont from 'next/font/local'")
    expect(fonts).not.toContain('Noto_Sans_JP')
    const src = /src: '([^']+)'/.exec(notoBlock())?.[1] ?? ''
    expect(join('src/components/layout', src)).toBe(SUBSET_FONT)
    expect(existsSync(SUBSET_FONT)).toBe(true)
  })

  it('a Noto Sans JP não é pré-carregada, cobre os pesos 400 e 700 e não gera fonte de reserva', () => {
    const options = notoBlock()
    expect(options).toContain("variable: '--font-noto-sans-jp'")
    expect(options).toContain("weight: '400 700'")
    expect(options).toContain("display: 'swap'")
    expect(options).toContain('preload: false')
    expect(options).toContain('adjustFontFallback: false')
  })

  it('só os trechos em japonês usam o --font-jp', () => {
    expect(layoutCss).toMatch(/:root :lang\(ja\)\s*\{\s*font-family:\s*var\(--font-jp\);\s*\}/)
    const users = cssFiles.filter((path) => readFileSync(path, 'utf8').includes('var(--font-jp)'))
    expect(users.map((path) => relative('.', path))).toEqual(['src/components/layout/layout.css'])
  })

  it('a Rubik Glitch é declarada só na rota da 404, com a variável que o --font-glitch lê', () => {
    expect(glitch).toContain("variable: '--font-rubik-glitch'")
    expect(layout).not.toContain('--font-rubik-glitch')
    expect(notfoundCss).toMatch(/\.notfound\s*\{[^}]*--font-glitch:\s*var\(--font-rubik-glitch\), /)
  })

  it('no :root o --font-glitch é só o fallback, porque a variável da Rubik só existe na rota da 404', () => {
    expect(base['font-glitch']).toBe('system-ui, sans-serif')
  })
})
