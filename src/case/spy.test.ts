import { describe, expect, it } from 'vitest'
import { activeSection } from './spy'

describe('activeSection', () => {
  const viewport = 1000

  it('é a primeira parte quando nenhuma passou da linha de leitura', () => {
    expect(activeSection([400, 900, 1500], viewport, false)).toBe(0)
  })

  it('é a última parte cujo topo já passou da linha de leitura, a 30% da janela', () => {
    expect(activeSection([-500, 200, 900], viewport, false)).toBe(1)
    expect(activeSection([-900, -300, 250], viewport, false)).toBe(2)
  })

  it('uma parte curta clicada, com o topo em 0, continua sendo a ativa, mesmo com a próxima dentro da linha de leitura', () => {
    expect(activeSection([-300, 0, 160, 330, 480], viewport, false)).toBe(1)
    expect(activeSection([0, 160, 330, 480], viewport, false)).toBe(0)
    expect(activeSection([-120, 1, 140, 260], viewport, false)).toBe(1)
  })

  it('a ancoragem tem tolerância de 2 px e não vale para quem está mais longe', () => {
    expect(activeSection([-2, 150, 280], viewport, false)).toBe(0)
    expect(activeSection([-3, 150, 280], viewport, false)).toBe(2)
  })

  it('o topo exatamente na linha de leitura já conta', () => {
    expect(activeSection([-10, 300, 700], viewport, false)).toBe(1)
  })

  it('no fim da página é sempre a última, mesmo que o topo dela não tenha chegado à linha', () => {
    expect(activeSection([-900, -400, 600], viewport, true)).toBe(2)
  })

  it('a linha de leitura fica a 30% da janela: uma parte com o topo em 40% ainda não é a ativa', () => {
    expect(activeSection([-200, 400], viewport, false)).toBe(0)
    expect(activeSection([-200, 299], viewport, false)).toBe(1)
  })

  it('sem partes não há ativa', () => {
    expect(activeSection([], viewport, false)).toBe(-1)
  })
})
