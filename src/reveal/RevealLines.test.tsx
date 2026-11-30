import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import RevealLines from './RevealLines'

const words = ['Engenheiro', 'de', 'software', 'backend', 'e', 'tech', 'lead']
const lines = [
  [0, 1],
  [2, 3],
  [4, 5, 6],
]

describe('linhas do título', () => {
  const html = renderToString(<RevealLines text={words.join(' ')} words={words} lines={lines} />)

  it('cada linha vive numa máscara, com o texto das suas palavras', () => {
    expect(html.match(/class="reveal-title__mask"/g)).toHaveLength(3)
    expect(html).toContain('>Engenheiro de<')
    expect(html).toContain('>software backend<')
    expect(html).toContain('>e tech lead<')
  })

  it('cada linha leva o seu atraso por variável CSS, na ordem', () => {
    const delays = [...html.matchAll(/style="--i:(\d+)"/g)].map((match) => Number(match[1]))
    expect(delays).toEqual([0, 1, 2])
  })

  it('as linhas são decorativas e o texto inteiro fica uma vez só para leitor de tela', () => {
    expect(html).toMatch(
      /class="reveal-title__lines"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="reveal-title__lines"/,
    )
    expect(html).toMatch(
      /<span class="visually-hidden">Engenheiro de software backend e tech lead<\/span>/,
    )
    expect(html.match(/visually-hidden/g)).toHaveLength(1)
  })

  it('as linhas, unidas com espaço, reconstroem o título', () => {
    const texts = [...html.matchAll(/class="reveal-title__line"[^>]*>([^<]*)</g)].map(
      (match) => match[1],
    )
    expect(texts).toHaveLength(3)
    expect(texts.join(' ')).toBe(words.join(' '))
  })

  it('uma linha só rende uma máscara com atraso zero', () => {
    const single = renderToString(
      <RevealLines text="Projetos" words={['Projetos']} lines={[[0]]} />,
    )
    expect(single.match(/class="reveal-title__mask"/g)).toHaveLength(1)
    expect(single).toContain('style="--i:0"')
  })
})
