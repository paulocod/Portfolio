import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const raiz = resolve(import.meta.dirname, '..')
const projetos = ['tsconfig.json', 'tsconfig.test.json', 'tsconfig.e2e.json'] as const

const lerConfig = (arquivo: string) =>
  JSON.parse(readFileSync(resolve(raiz, arquivo), 'utf8')) as {
    extends?: string
    include?: string[]
    files?: string[]
  }

const arquivosDoProjeto = (arquivo: string) =>
  execFileSync(resolve(raiz, 'node_modules/.bin/tsc'), ['-p', arquivo, '--listFilesOnly'], {
    cwd: raiz,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\n')
    .filter((linha) => linha && !linha.includes('/node_modules/'))
    .map((linha) => linha.replace(`${raiz}/`, ''))

const rastreados = () =>
  execFileSync('git', ['ls-files', '*.ts', '*.tsx', '*.mts'], { cwd: raiz, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)

const ehTeste = (arquivo: string) => /\.test\.tsx?$/.test(arquivo)

describe('projetos do TypeScript', () => {
  it('a base só carrega opções do compilador, sem listar arquivos', () => {
    const base = lerConfig('tsconfig.base.json')

    expect(base.include).toBeUndefined()
    expect(base.files).toBeUndefined()
  })

  it.each(projetos)('%s estende a base', (projeto) => {
    expect(lerConfig(projeto).extends).toBe('./tsconfig.base.json')
  })

  it.each(projetos)('%s declara os arquivos que checa', (projeto) => {
    expect(lerConfig(projeto).include?.length).toBeGreaterThan(0)
  })

  it('o projeto do app não checa teste nem e2e', () => {
    const intrusos = arquivosDoProjeto('tsconfig.json').filter(
      (arquivo) => ehTeste(arquivo) || arquivo.startsWith('e2e/') || arquivo.includes('.spec.'),
    )

    expect(intrusos).toEqual([])
  })

  it('o projeto de teste checa todo teste', () => {
    const checados = new Set(arquivosDoProjeto('tsconfig.test.json'))
    const faltando = rastreados().filter((arquivo) => ehTeste(arquivo) && !checados.has(arquivo))

    expect(faltando).toEqual([])
  })

  it('o projeto e2e checa todo spec', () => {
    const checados = new Set(arquivosDoProjeto('tsconfig.e2e.json'))
    const faltando = rastreados().filter(
      (arquivo) => arquivo.startsWith('e2e/') && !checados.has(arquivo),
    )

    expect(faltando).toEqual([])
  })

  it('nenhum arquivo TypeScript fica sem projeto', () => {
    const checados = new Set(projetos.flatMap(arquivosDoProjeto))
    const orfaos = rastreados().filter((arquivo) => !checados.has(arquivo))

    expect(orfaos).toEqual([])
  })
})
