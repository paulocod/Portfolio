import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import PostToc from './PostToc'

const items = [
  { id: 'contexto', text: 'Contexto' },
  { id: 'decisao', text: 'Decisão' },
]

describe('índice lateral do artigo', () => {
  const html = renderToString(<PostToc items={items} title="Neste artigo" />)
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]

  it('cada item mostra só o texto, sem número, e leva à âncora do título', () => {
    expect(links.map(([, , content]) => visibleText(content))).toEqual(['Contexto', 'Decisão'])
    expect(links.map(([, attributes]) => /href="([^"]*)"/.exec(attributes)?.[1])).toEqual([
      '#contexto',
      '#decisao',
    ])
    expect(html).not.toMatch(/__number|\b0\d\b/)
  })

  it('o item ativo continua marcado com aria-current', () => {
    expect(links[0][1]).toContain('aria-current="location"')
    expect(links[1][1]).not.toContain('aria-current')
  })
})
