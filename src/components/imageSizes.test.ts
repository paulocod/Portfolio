import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files('src').filter((path) => /\.tsx$/.test(path) && !/\.test\./.test(path))

const images = sources.flatMap((path) =>
  [...readFileSync(path, 'utf8').matchAll(/<Image\b[\s\S]*?\/>/g)].map((match) => ({
    path,
    tag: match[0],
  })),
)

const filled = images.filter(({ tag }) => /\bfill\b/.test(tag))

describe('imagens do next/image com fill', () => {
  it('há imagens com fill para conferir', () => {
    expect(filled.length).toBeGreaterThanOrEqual(2)
  })

  it.each(filled.map(({ path, tag }) => [path, tag] as const))(
    '%s declara sizes, para o navegador pedir a imagem do tamanho certo',
    (_path, tag) => {
      expect(tag).toMatch(/\bsizes=/)
    },
  )

  it('nenhum sizes é vazio nem usa um valor sem unidade', () => {
    for (const { tag } of filled) {
      const sizes = /\bsizes=(?:"([^"]*)"|\{[^}]*\})/.exec(tag)?.[1] ?? ''
      expect(sizes).not.toBe('')
      expect(sizes).toMatch(/\d+(?:px|vw)/)
    }
  })
})
