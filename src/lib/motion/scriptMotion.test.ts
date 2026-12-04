import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files('src')
  .filter((path) => /\.(ts|tsx)$/.test(path) && !/\.test\./.test(path))
  .map((path) => ({ path, text: readFileSync(path, 'utf8') }))

const ANIMATE_ALLOWED = ['src/lib/transition/controller.ts']

describe('movimento em TypeScript', () => {
  it('só a cortina usa a Web Animations API, e ela lê a versão reduzida', () => {
    expect(sources.filter(({ text }) => /\.animate\(/.test(text)).map(({ path }) => path)).toEqual(
      ANIMATE_ALLOWED,
    )
  })

  it('nenhum componente anima por transition em style inline', () => {
    expect(
      sources
        .filter(({ text }) => /style=\{\{[^}]*\btransition/.test(text))
        .map(({ path }) => path),
    ).toEqual([])
  })

  it('data-motion só é lido ou gravado com os valores que o site usa, reduced e full', () => {
    const offenders = sources.flatMap(({ path, text }) =>
      [
        ...text.matchAll(/dataset\.motion\s*[!=]==?\s*['"]([^'"]*)['"]/g),
        ...text.matchAll(/data-motion=["']?([^"'\]\s>]*)/g),
        ...text.matchAll(/dataset\.motion\s*=(?!=)\s*[^;\n]*?['"]([^'"]*)['"]/g),
      ]
        .map(([, value]) => value)
        .filter((value) => value !== 'reduced' && value !== 'full')
        .map((value) => `${path}: ${value}`),
    )
    expect(offenders).toEqual([])
  })
})
