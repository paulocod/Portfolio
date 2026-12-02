import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const declared = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
const biome = readFileSync('biome.json', 'utf8')
const globals = readFileSync('src/app/[locale]/globals.css', 'utf8')

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files('src').filter(
  (path) => /\.(ts|tsx|mjs|css)$/.test(path) && !/\.test\./.test(path),
)

const OLD_SITE = [
  'tailwindcss',
  '@tailwindcss/postcss',
  'autoprefixer',
  'postcss',
  'framer-motion',
  'swiper',
]

const CONFIG = /^(?:postcss|tailwind)\.config\.(?:js|cjs|mjs|ts|mts|cts|json)$/

const configsIn = (names: string[]): string[] => names.filter((name) => CONFIG.test(name))

describe('sem Tailwind, framer-motion nem Swiper', () => {
  it.each(OLD_SITE)('%s não está no package.json', (name) => {
    expect(declared).not.toContain(name)
  })

  it('a checagem de config pega qualquer extensão', () => {
    const names = ['postcss.config.cjs', 'postcss.config.mts', 'tailwind.config.json']
    expect(configsIn([...names, 'next.config.mjs', 'postcss.config.cjs.bak'])).toEqual(names)
  })

  it('não há config do Tailwind nem do PostCSS, e o Next usa o PostCSS padrão dele', () => {
    expect(configsIn(readdirSync('.'))).toEqual([])
  })

  it('o globals.css não traz diretivas do Tailwind', () => {
    expect(globals).not.toMatch(/@tailwind|@apply/)
  })

  it('nenhum CSS importa o Tailwind v4', () => {
    const offenders = sources
      .filter((path) => path.endsWith('.css'))
      .filter((path) => /@import\s+(?:url\()?['"]tailwindcss['"]/.test(readFileSync(path, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('nenhum código importa as bibliotecas do site antigo', () => {
    const offenders = sources.filter((path) =>
      /from ['"](?:framer-motion|swiper|tailwindcss|@tailwindcss\/)/.test(
        readFileSync(path, 'utf8'),
      ),
    )
    expect(offenders).toEqual([])
  })

  it('o biome não aceita mais as diretivas do Tailwind', () => {
    expect(biome).not.toContain('tailwind')
  })
})
