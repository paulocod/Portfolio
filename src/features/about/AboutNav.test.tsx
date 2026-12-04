import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import AboutNav from './AboutNav'

const items = [
  { id: 'o-que-eu-faco', label: 'O que eu faço' },
  { id: 'stack', label: 'Stack' },
]

describe('índice lateral do Sobre', () => {
  const html = renderToString(<AboutNav items={items} label="Nesta página" />)
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]

  it('cada item mostra só o texto, sem número, e leva à âncora da seção', () => {
    expect(links.map(([, , content]) => visibleText(content))).toEqual(['O que eu faço', 'Stack'])
    expect(links.map(([, attributes]) => /href="([^"]*)"/.exec(attributes)?.[1])).toEqual([
      '#o-que-eu-faco',
      '#stack',
    ])
    expect(html).not.toMatch(/__number|\b0\d\b/)
  })

  it('o item ativo continua marcado com aria-current', () => {
    expect(links[0][1]).toContain('aria-current="location"')
    expect(links[1][1]).not.toContain('aria-current')
  })
})
