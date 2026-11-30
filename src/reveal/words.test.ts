import { describe, expect, it } from 'vitest'
import { keyedWords, splitWords } from './words'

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

describe('keyedWords', () => {
  it('dá uma chave única a cada palavra, mesmo repetida', () => {
    const keyed = keyedWords(['de', 'um', 'de', 'de'])
    expect(new Set(keyed.map((item) => item.key)).size).toBe(4)
    expect(keyed.map((item) => item.word)).toEqual(['de', 'um', 'de', 'de'])
  })

  it('a chave depende da palavra e da ocorrência, e não da posição', () => {
    expect(keyedWords(['a', 'b', 'a']).map((item) => item.key)).toEqual(['a-0', 'b-0', 'a-1'])
  })

  it('a chave de uma palavra não muda quando entram palavras diferentes antes dela', () => {
    expect(keyedWords(['x', 'a']).at(-1)?.key).toBe(keyedWords(['y', 'z', 'a']).at(-1)?.key)
  })

  it('sem palavras devolve lista vazia', () => {
    expect(keyedWords([])).toEqual([])
  })
})
