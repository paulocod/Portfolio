import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const PREFIX = '.biome-tmp-'
let dir = ''

const removeLeftovers = () => {
  for (const entry of readdirSync('.')) {
    if (entry.startsWith(PREFIX)) rmSync(entry, { recursive: true, force: true })
  }
}

beforeAll(() => {
  removeLeftovers()
  dir = mkdtempSync(PREFIX)
})

afterAll(removeLeftovers)

const lint = (name: string, content: string) => {
  const path = join(dir, name)
  writeFileSync(path, content)
  const { status, stdout, stderr } = spawnSync('./node_modules/.bin/biome', ['lint', path], {
    encoding: 'utf8',
  })
  return { status, output: `${stdout}${stderr}` }
}

const passes = (name: string, content: string) => {
  expect(lint(name, content).status).toBe(0)
}

const failsWith = (rule: string, name: string, content: string) => {
  const result = lint(name, content)
  expect(result.status).toBe(1)
  expect(result.output).toContain(rule)
}

describe('convenções travadas no Biome', () => {
  it('módulo .ts em Pascal sem export de mesmo nome reprova', () => {
    failsWith('useFilenamingConvention', 'Foo.ts', 'export const bar = 1\n')
  })

  it('arquivo em Pascal com export de mesmo nome passa, mesmo com outros exports', () => {
    passes('Foo.tsx', 'export const Foo = () => null\nexport const Extra = () => null\n')
  })

  it('reservado do Next em kebab passa', () => {
    passes('opengraph-image.tsx', 'export const size = { width: 1 }\n')
  })

  it('teste em Pascal, com o nome do componente que testa, passa', () => {
    passes('Button.test.tsx', 'export const caso = 1\n')
  })

  it('teste com nome fora dos padrões reprova', () => {
    failsWith('useFilenamingConvention', 'foo_Bar-baz.test.ts', 'export const caso = 1\n')
  })

  it('interface reprova e type passa', () => {
    failsWith('useConsistentTypeDefinitions', 'item.ts', 'export interface Item { href: string }\n')
    passes('item.ts', 'export type Item = { href: string }\n')
  })

  it('barrel novo reprova', () => {
    failsWith('noBarrelFile', 'barrel.ts', "export * from './nav'\n")
  })

  it('reexport dentro de um módulo com código também reprova, e de tipo passa', () => {
    failsWith('noBarrelFile', 'misto.ts', "export const a = 1\nexport { b } from './nav'\n")
    passes('tipos.ts', "export const a = 1\nexport type { B } from './nav'\n")
  })
})
