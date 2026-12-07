import { describe, expect, it } from 'vitest'
import { revealBootScript } from './jsClassScript'

const fakeDocument = (throwing = false) => {
  const classes = new Set<string>()
  const documentElement = {
    classList: {
      add: (name: string) => {
        if (throwing) throw new Error('sem classList')
        classes.add(name)
      },
    },
  }
  return { document: { documentElement }, classes }
}

const run = (document: unknown) => new Function('document', revealBootScript)(document)

describe('revealBootScript', () => {
  it('marca o html com a classe js, antes da primeira pintura', () => {
    const { document, classes } = fakeDocument()
    run(document)
    expect([...classes]).toEqual(['js'])
  })

  it('rodar duas vezes não duplica nem falha', () => {
    const { document, classes } = fakeDocument()
    run(document)
    run(document)
    expect(classes.size).toBe(1)
  })

  it('nunca lança, mesmo se o documento não deixar marcar a classe', () => {
    const { document } = fakeDocument(true)
    expect(() => run(document)).not.toThrow()
  })

  it('é uma expressão autocontida, sem import e sem comentário', () => {
    expect(revealBootScript).not.toMatch(/\bimport\b|\/\/|\/\*/)
  })
})
