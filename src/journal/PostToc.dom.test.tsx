import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PostToc from './PostToc'

const items = [
  { id: 'contexto', text: 'Contexto' },
  { id: 'decisao', text: 'Decisão' },
]

describe('índice lateral do artigo no DOM', () => {
  it('cada item mostra só o texto e leva à âncora do título', () => {
    render(<PostToc items={items} title="Neste artigo" />)
    const toc = screen.getByRole('navigation', { name: 'Neste artigo' })
    const links = [...toc.querySelectorAll('a')]
    expect(links.map((link) => link.textContent)).toEqual(['Contexto', 'Decisão'])
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['#contexto', '#decisao'])
  })

  it('um item só fica marcado como atual', () => {
    render(
      <>
        <h2 id="contexto">Contexto</h2>
        <h2 id="decisao">Decisão</h2>
        <PostToc items={items} title="Neste artigo" />
      </>,
    )
    const toc = screen.getByRole('navigation', { name: 'Neste artigo' })
    expect(toc.querySelectorAll('[aria-current="location"]')).toHaveLength(1)
  })
})
