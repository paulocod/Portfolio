import { describe, expect, it } from 'vitest'
import { type Heading, remarkOutline } from './outline'

const h2 = (value: string) => ({
  type: 'heading',
  depth: 2,
  children: [{ type: 'text', value }],
})

const outline = (children: object[]) => {
  const headings: Heading[] = []
  remarkOutline(headings)()({ type: 'root', children } as never)
  return headings
}

describe('índice do post', () => {
  it('ids únicos mesmo com título repetido, título que vira id com sufixo e id do layout', () => {
    const ids = outline([h2('Passo'), h2('Passo'), h2('Passo 2'), h2('Main content')]).map(
      (heading) => heading.id,
    )
    expect(new Set(ids).size).toBe(4)
    for (const reserved of ['main-content', 'menu-principal', 'post-title', 'post-links-title'])
      expect(ids).not.toContain(reserved)
    expect(ids[0]).toBe('passo')
  })

  it('numera a figura em bloco e a figura dentro de parágrafo, na ordem do texto', () => {
    const figure = (type: string) => ({ type, name: 'Figure', attributes: [] as object[] })
    const block = figure('mdxJsxFlowElement')
    const inline = figure('mdxJsxTextElement')
    outline([block, { type: 'paragraph', children: [inline] }])
    const number = (node: { attributes: object[] }) =>
      (node.attributes as { name: string; value: string }[]).find((a) => a.name === 'number')?.value
    expect([number(block), number(inline)]).toEqual(['1', '2'])
  })
})
