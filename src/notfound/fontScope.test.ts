import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files('src')
  .map((path) => relative('.', path).split(sep).join('/'))
  .filter((path) => /\.(ts|tsx|css)$/.test(path) && !/\.test\.(ts|tsx)$/.test(path))

const using = (pattern: RegExp): string[] =>
  sources.filter((path) => pattern.test(readFileSync(path, 'utf8'))).sort()

describe('a Rubik Glitch só carrega na rota da 404', () => {
  it('só o rubik.ts declara a fonte, pelo next/font, que a hospeda no próprio site', () => {
    expect(using(/Rubik_Glitch/)).toEqual(['src/notfound/rubik.ts'])
    expect(readFileSync('src/notfound/rubik.ts', 'utf8')).toContain("from 'next/font/google'")
  })

  it('só a página da 404 importa o rubik.ts, e nenhum layout', () => {
    expect(using(/from '[^']*notfound\/rubik'|from '\.\/rubik'/)).toEqual([
      'src/app/[locale]/nao-encontrada/page.tsx',
    ])
  })

  it('só a página da 404 usa a NotFoundPage, e só o CSS dela lê a variável da fonte', () => {
    expect(using(/notfound\/NotFoundPage'/)).toEqual(['src/app/[locale]/nao-encontrada/page.tsx'])
    expect(using(/var\(--font-rubik-glitch\)/)).toEqual(['src/notfound/notfound.css'])
    expect(using(/notfound\.css'/)).toEqual(['src/notfound/NotFoundPage.tsx'])
  })

  it('nenhum arquivo busca fonte em origem externa', () => {
    expect(using(/fonts\.(googleapis|gstatic)\.com/)).toEqual([])
  })

  it('não é pré-carregada e troca a fonte como as outras do site', () => {
    const font = readFileSync('src/notfound/rubik.ts', 'utf8')
    expect(font).toContain('preload: false')
    expect(font).toContain("display: 'swap'")
  })
})
