import { describe, expect, it } from 'vitest'
import { splitWords } from './words'

describe('splitWords', () => {
  it('separa por espaço e descarta vazios', () => {
    expect(splitWords('  Ficha   técnica\nde  projeto ')).toEqual([
      'Ficha',
      'técnica',
      'de',
      'projeto',
    ])
  })

  it('devolve lista vazia para texto em branco', () => {
    expect(splitWords('   ')).toEqual([])
    expect(splitWords('')).toEqual([])
  })

  it('mantém a pontuação colada à palavra', () => {
    expect(splitWords('Olá, mundo.')).toEqual(['Olá,', 'mundo.'])
  })

  it('uma palavra só vira uma lista de um item', () => {
    expect(splitWords('Projetos')).toEqual(['Projetos'])
  })
})
