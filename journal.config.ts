import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'

const refuse = (): never => {
  throw new Error('Journal: o cabeçalho só aceita YAML (---); ---js não é permitido')
}

const MATTER_OPTIONS = { engines: { js: refuse, javascript: refuse } }

const FILE = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(pt|en)\.mdx$/

export const publishedJournalSlugs = (dir = 'content/journal') => {
  const files = readdirSync(dir)
    .map((name) => FILE.exec(name))
    .filter((match) => match !== null)
  const drafts = new Set(
    files
      .filter(
        ([name]) =>
          matter(readFileSync(join(dir, name), 'utf8'), MATTER_OPTIONS).data.draft === true,
      )
      .map(([, slug]) => slug),
  )
  return [...new Set(files.map(([, slug]) => slug))].filter((slug) => !drafts.has(slug)).sort()
}
