import { describe, expect, it } from 'vitest'
import { groupIntoLines, lineText } from './lines'

describe('groupIntoLines', () => {
  it('agrupa palavras com o mesmo topo na mesma linha', () => {
    expect(groupIntoLines([0, 0, 0, 48, 48, 96])).toEqual([[0, 1, 2], [3, 4], [5]])
  })

  it('tolera diferenças pequenas de topo', () => {
    expect(groupIntoLines([0, 2, 3, 50, 51])).toEqual([
      [0, 1, 2],
      [3, 4],
    ])
  })

  it('devolve lista vazia sem palavras', () => {
    expect(groupIntoLines([])).toEqual([])
  })

  it('respeita a tolerância informada', () => {
    expect(groupIntoLines([0, 10], 12)).toEqual([[0, 1]])
    expect(groupIntoLines([0, 10], 4)).toEqual([[0], [1]])
  })

  it('a tolerância é medida contra o topo da primeira palavra da linha, e não da vizinha', () => {
    expect(groupIntoLines([0, 3, 6])).toEqual([[0, 1], [2]])
  })

  it('o limite da tolerância é inclusivo', () => {
    expect(groupIntoLines([0, 4])).toEqual([[0, 1]])
    expect(groupIntoLines([0, 5])).toEqual([[0], [1]])
  })

  it('uma única palavra é uma única linha', () => {
    expect(groupIntoLines([12])).toEqual([[0]])
  })

  it('cada índice aparece uma única vez e em ordem', () => {
    const lines = groupIntoLines([0, 0, 30, 30, 30, 60])
    expect(lines.flat()).toEqual([0, 1, 2, 3, 4, 5])
  })
})

describe('lineText', () => {
  it('junta as palavras da linha com um espaço', () => {
    expect(lineText(['Ficha', 'técnica', 'de', 'projeto'], [1, 2])).toBe('técnica de')
  })

  it('uma linha com uma palavra devolve só a palavra', () => {
    expect(lineText(['Ficha', 'técnica'], [0])).toBe('Ficha')
  })

  it('juntar todas as linhas reconstrói o texto original', () => {
    const words = ['Um', 'título', 'em', 'três', 'linhas']
    const lines = groupIntoLines([0, 0, 40, 40, 80])
    expect(lines.map((line) => lineText(words, line)).join(' ')).toBe(words.join(' '))
  })
})
