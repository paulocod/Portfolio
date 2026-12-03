import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

const dir = mkdtempSync('src/repo/tmp-')

afterAll(() => rmSync(dir, { recursive: true, force: true }))

const lint = (name: string, content: string) => {
  const path = join(dir, name)
  writeFileSync(path, content)
  return spawnSync('./node_modules/.bin/biome', ['lint', path], { encoding: 'utf8' }).status
}

describe('convenções travadas no Biome', () => {
  it('módulo .ts em Pascal sem export de mesmo nome reprova', () => {
    expect(lint('Foo.ts', 'export const bar = 1\n')).toBe(1)
  })

  it('arquivo em Pascal com export de mesmo nome passa', () => {
    expect(lint('Foo.tsx', 'export const Foo = () => null\n')).toBe(0)
  })

  it('reservado do Next em kebab passa', () => {
    expect(lint('opengraph-image.tsx', 'export const size = { width: 1 }\n')).toBe(0)
  })

  it('teste em Pascal, com o nome do componente que testa, passa', () => {
    expect(lint('Button.test.tsx', 'export const caso = 1\n')).toBe(0)
  })

  it('interface reprova e type passa', () => {
    expect(lint('item.ts', 'export interface Item { href: string }\n')).toBe(1)
    expect(lint('item.ts', 'export type Item = { href: string }\n')).toBe(0)
  })

  it('barrel novo reprova', () => {
    expect(lint('barrel.ts', "export * from './nav'\n")).toBe(1)
  })
})
