import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const lint = (path: string, content: string) =>
  spawnSync('./node_modules/.bin/biome', ['lint', '--write', `--stdin-file-path=${path}`], {
    input: content,
    encoding: 'utf8',
  })

describe('convenções travadas no Biome', () => {
  it('módulo .ts em Pascal sem export de mesmo nome reprova', () => {
    expect(lint('src/layout/Foo.ts', 'export const bar = 1\n').status).toBe(1)
  })

  it('arquivo em Pascal com export de mesmo nome passa', () => {
    expect(lint('src/layout/Foo.tsx', 'export const Foo = () => null\n').status).toBe(0)
  })

  it('reservado do Next em kebab passa', () => {
    expect(
      lint('src/app/[locale]/opengraph-image.tsx', 'export const size = { width: 1 }\n').status,
    ).toBe(0)
  })

  it('teste em Pascal, com o nome do componente que testa, passa', () => {
    expect(lint('src/ui/Button.test.tsx', 'export const caso = 1\n').status).toBe(0)
  })

  it('interface reprova e type passa', () => {
    expect(lint('src/layout/nav.ts', 'export interface Item { href: string }\n').status).toBe(1)
    expect(lint('src/layout/nav.ts', 'export type Item = { href: string }\n').status).toBe(0)
  })

  it('barrel novo reprova', () => {
    expect(lint('src/layout/barrel.ts', "export * from './nav'\n").status).toBe(1)
  })
})
