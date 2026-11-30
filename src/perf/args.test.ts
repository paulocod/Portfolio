import { describe, expect, it } from 'vitest'
import { DEFAULT_PAGES, parseArgs } from './args'

describe('parseArgs', () => {
  it('sem argumentos, usa os padrões', () => {
    expect(parseArgs([])).toEqual({
      base: 'http://localhost:3000',
      runs: 5,
      pages: DEFAULT_PAGES,
      profiles: ['mobile', 'desktop'],
      json: null,
      throttle: true,
      paused: false,
    })
  })

  it('lê cada opção', () => {
    expect(
      parseArgs([
        '--base',
        'http://localhost:3901/',
        '--runs',
        '3',
        '--pages',
        '/pt,/pt/sobre',
        '--profile',
        'mobile',
        '--json',
        'saida.json',
        '--no-throttle',
        '--paused',
      ]),
    ).toEqual({
      base: 'http://localhost:3901',
      runs: 3,
      pages: ['/pt', '/pt/sobre'],
      profiles: ['mobile'],
      json: 'saida.json',
      throttle: false,
      paused: true,
    })
  })

  it('tira os espaços dos caminhos', () => {
    expect(parseArgs(['--pages', '/pt, /pt/sobre ,/en']).pages).toEqual(['/pt', '/pt/sobre', '/en'])
  })

  it.each(['abc', '0', '-1', '2.5', ''])('rejeita --runs %s', (value) => {
    expect(() => parseArgs(['--runs', value])).toThrow('--runs')
  })

  it('rejeita perfil desconhecido já na leitura', () => {
    expect(() => parseArgs(['--profile', 'tablet'])).toThrow('--profile')
  })

  it('rejeita caminho que não começa com barra, e lista vazia', () => {
    expect(() => parseArgs(['--pages', 'pt'])).toThrow('--pages')
    expect(() => parseArgs(['--pages', ''])).toThrow('--pages')
  })

  it('rejeita opção sem valor e opção desconhecida', () => {
    expect(() => parseArgs(['--base'])).toThrow('--base')
    expect(() => parseArgs(['--json'])).toThrow('--json')
    expect(() => parseArgs(['--base', '--runs', '3'])).toThrow('--base')
    expect(() => parseArgs(['--rapido'])).toThrow('--rapido')
  })
})
