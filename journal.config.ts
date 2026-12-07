import { readdirSync } from 'node:fs'

const FILE = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(pt|en)\.mdx$/

export const publishedJournalSlugs = (dir = 'content/journal') => {
  const slugs = readdirSync(dir)
    .map((name) => FILE.exec(name)?.[1])
    .filter((slug) => slug !== undefined)
  return [...new Set(slugs)].sort()
}
