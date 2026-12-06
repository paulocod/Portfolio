export type Heading = { id: string; text: string; depth: 2 | 3 }

type MdNode = {
  type: string
  name?: string | null
  attributes?: { type: string; name?: string; value?: unknown }[]
  children?: MdNode[]
}

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const RESERVED_IDS = new Set([
  'main-content',
  'menu-principal',
  'post-title',
  'post-links-title',
  'post-links-title-inline',
])

const JSX_ELEMENTS = new Set(['mdxJsxFlowElement', 'mdxJsxTextElement'])

const textOf = (node: HastNode): string =>
  node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(textOf).join('')

const walk = <T extends { children?: T[] }>(node: T, visit: (node: T) => void) => {
  visit(node)
  for (const child of node.children ?? []) walk(child, visit)
}

export const rehypeOutline = (headings: Heading[]) => () => (tree: HastNode) => {
  walk(tree, (node) => {
    if (node.type !== 'element' || (node.tagName !== 'h2' && node.tagName !== 'h3')) return
    const id = String(node.properties?.id ?? '')
    if (RESERVED_IDS.has(id))
      throw new Error(`Journal: o título "${textOf(node).trim()}" gera o id reservado "${id}"`)
    headings.push({ id, text: textOf(node).trim(), depth: node.tagName === 'h2' ? 2 : 3 })
  })
}

export const remarkFigureNumbers = () => () => (tree: MdNode) => {
  let figures = 0
  walk(tree, (node) => {
    if (JSX_ELEMENTS.has(node.type) && node.name === 'Figure') {
      figures += 1
      node.attributes = [
        ...(node.attributes ?? []).filter((attribute) => attribute.name !== 'number'),
        { type: 'mdxJsxAttribute', name: 'number', value: String(figures) },
      ]
    }
  })
}
