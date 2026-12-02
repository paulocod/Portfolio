import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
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

const OLD_SITE = ['tailwindcss', 'autoprefixer', 'postcss', 'framer-motion', 'swiper']

describe('sem Tailwind, framer-motion nem Swiper', () => {
  it.each(OLD_SITE)('%s não está no package.json', (name) => {
    expect(declared).not.toContain(name)
  })

  it('não há config do Tailwind nem do PostCSS, e o Next usa o PostCSS padrão dele', () => {
    for (const path of [
      'tailwind.config.ts',
      'tailwind.config.js',
      'postcss.config.js',
      'postcss.config.mjs',
    ])
      expect(existsSync(path), path).toBe(false)
  })

  it('o globals.css não traz diretivas do Tailwind', () => {
    expect(globals).not.toMatch(/@tailwind|@apply/)
  })

  it('nenhum código importa as bibliotecas do site antigo', () => {
    const offenders = sources.filter((path) =>
      /from ['"](?:framer-motion|swiper|tailwindcss)/.test(readFileSync(path, 'utf8')),
    )
    expect(offenders).toEqual([])
  })

  it('o biome não aceita mais as diretivas do Tailwind', () => {
    expect(biome).not.toContain('tailwind')
  })
})
