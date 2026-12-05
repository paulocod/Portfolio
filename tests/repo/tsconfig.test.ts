import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type TsConfig = {
  include?: string[]
  exclude?: string[]
  extends?: string
  compilerOptions?: { types?: string[] }
}

const read = (file: string): TsConfig => JSON.parse(readFileSync(file, 'utf8'))

const DEV_ONLY = ['e2e', 'playwright.config.ts', 'tests/repo']

describe('tsconfig: o build não checa o que depende de devDependency', () => {
  it.each(DEV_ONLY)('o tsconfig.json exclui %s, que depende de devDependency', (entry) => {
    expect(read('tsconfig.json').exclude).toContain(entry)
  })

  it('o tsconfig.test.json confere o tests/repo que o build exclui', () => {
    expect(read('tsconfig.test.json').include).toContain('tests/repo/**/*.ts')
  })

  it('o tsconfig.e2e.json herda o principal e inclui só o que o build exclui', () => {
    const config = read('tsconfig.e2e.json')
    expect(config.extends).toBe('./tsconfig.json')
    expect(config.include).toEqual(expect.arrayContaining(['e2e/**/*.ts', 'playwright.config.ts']))
  })

  it('o tsconfig.e2e.json declara os tipos do Node, em vez de depender do next-env.d.ts gerado', () => {
    expect(read('tsconfig.e2e.json').compilerOptions?.types).toContain('node')
  })

  it('o type-check confere o e2e à parte', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts['type-check']).toContain('-p tsconfig.e2e.json')
  })
})
