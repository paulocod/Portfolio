import data from '../../../content/journal/authors.json'

export type Author = { name: string; photo: string }

const AUTHORS: Readonly<Record<string, Author>> = data

export const isAuthor = (value: unknown): value is string =>
  typeof value === 'string' && Object.hasOwn(AUTHORS, value)

export const getAuthor = (id: string): Author => {
  const author = AUTHORS[id]
  if (!author) throw new Error(`Journal: autor desconhecido "${id}"`)
  return author
}
