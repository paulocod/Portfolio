export type Heading = { id: string; text: string }

type Node = {
  type: string
  depth?: number
  name?: string | null
  value?: string
  children?: Node[]
  attributes?: { type: string; name?: string; value?: unknown }[]
  data?: { hProperties?: Record<string, unknown> }
}

const textOf = (node: Node): string =>
  node.type === 'text' || node.type === 'inlineCode'
    ? (node.value ?? '')
    : (node.children ?? []).map(textOf).join('')

const walk = (node: Node, visit: (node: Node) => void) => {
  visit(node)
  for (const child of node.children ?? []) walk(child, visit)
}

export const slugify = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'secao'

const JSX_ELEMENTS = new Set(['mdxJsxFlowElement', 'mdxJsxTextElement'])

const RESERVED_IDS = [
  'main-content',
  'menu-principal',
  'post-title',
  'post-links-title',
  'post-links-title-inline',
]

const freeId = (base: string, used: Set<string>): string => {
  let id = base
  for (let suffix = 2; used.has(id); suffix += 1) id = `${base}-${suffix}`
  used.add(id)
  return id
}

export const remarkOutline = (headings: Heading[]) => () => (tree: Node) => {
  const used = new Set(RESERVED_IDS)
  let figures = 0
  walk(tree, (node) => {
    if (node.type === 'heading' && node.depth === 2) {
      const text = textOf(node).trim()
      const id = freeId(slugify(text), used)
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } }
      headings.push({ id, text })
    }
    if (JSX_ELEMENTS.has(node.type) && node.name === 'Figure') {
      figures += 1
      node.attributes = [
        ...(node.attributes ?? []).filter((attribute) => attribute.name !== 'number'),
        { type: 'mdxJsxAttribute', name: 'number', value: String(figures) },
      ]
    }
  })
}
