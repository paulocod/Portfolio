import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const all = files('src')

const stylesheets = all.filter((path) => path.endsWith('.css'))

const sources = all
  .filter((path) => /\.(ts|tsx)$/.test(path) && !/\.test\./.test(path))
  .map((path) => ({ path, text: readFileSync(path, 'utf8') }))

const importers = (stylesheet: string): string[] =>
  sources
    .filter(({ text }) => new RegExp(`import\\s+['"][^'"]*${basename(stylesheet)}['"]`).test(text))
    .map(({ path }) => path)

describe('todo CSS é carregado por algum código', () => {
  it('há folhas de estilo para conferir', () => {
    expect(stylesheets.length).toBeGreaterThanOrEqual(8)
  })

  it.each(stylesheets)('%s é importado por pelo menos um módulo', (stylesheet) => {
    expect(importers(stylesheet), stylesheet).not.toEqual([])
  })

  it('nenhum nome de arquivo CSS se repete, para o import não ser ambíguo', () => {
    const names = stylesheets.map((path) => basename(path))
    expect(new Set(names).size).toBe(names.length)
  })

  it('o CSS da cena é carregado pelo palco, que é quem usa as classes iso-stage', () => {
    expect(importers('src/lib/scene/scene.css')).toEqual(['src/lib/scene/IsoScene.tsx'])
  })
})
