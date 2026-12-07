import { describe, expect, it } from 'vitest'
import { type Heading, rehypeOutline, remarkFigureNumbers } from './outline'

const heading = (depth: number, id: string, text: string) => ({
  type: 'element',
  tagName: `h${depth}`,
  properties: { id },
  children: [{ type: 'text', value: text }],
})

const outline = (children: object[]) => {
  const headings: Heading[] = []
  rehypeOutline(headings)()({ type: 'root', children } as never)
  return headings
}

describe('índice do post', () => {
  it('coleta h2 e h3 com id, texto e nível, e ignora os outros níveis', () => {
    expect(
      outline([
        heading(1, 'a', 'Título'),
        heading(2, 'b', 'Seção'),
        heading(3, 'c', 'Detalhe'),
        heading(4, 'd', 'Miúdo'),
      ]),
    ).toEqual([
      { id: 'b', text: 'Seção', depth: 2 },
      { id: 'c', text: 'Detalhe', depth: 3 },
    ])
  })

  it('o texto do título junta o que há dentro de ênfase e código', () => {
    const node = {
      type: 'element',
      tagName: 'h2',
      properties: { id: 'x' },
      children: [
        { type: 'text', value: 'Por que a ' },
        {
          type: 'element',
          tagName: 'em',
          properties: {},
          children: [{ type: 'text', value: 'chave' }],
        },
        {
          type: 'element',
          tagName: 'code',
          properties: {},
          children: [{ type: 'text', value: ' id' }],
        },
      ],
    }
    expect(outline([node])[0].text).toBe('Por que a chave id')
  })

  it.each(['main-content', 'menu-principal', 'post-title', 'post-links-title'])(
    'o id reservado %s falha com uma mensagem que diz qual é',
    (id) => {
      expect(() => outline([heading(2, id, 'Qualquer')])).toThrow(id)
    },
  )

  it('numera a figura em bloco e a figura dentro de parágrafo, na ordem do texto', () => {
    const figure = (type: string) => ({ type, name: 'Figure', attributes: [] as object[] })
    const block = figure('mdxJsxFlowElement')
    const inline = figure('mdxJsxTextElement')
    remarkFigureNumbers()()({
      type: 'root',
      children: [block, { type: 'paragraph', children: [inline] }],
    } as never)
    const number = (node: { attributes: object[] }) =>
      (node.attributes as { name: string; value: string }[]).find((a) => a.name === 'number')?.value
    expect([number(block), number(inline)]).toEqual(['1', '2'])
  })
})
