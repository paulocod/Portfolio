import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = join(process.cwd(), 'content', 'journal')

const slugsOfType = (type: 'article' | 'video'): string[] =>
  readdirSync(DIR)
    .filter((name) => name.endsWith('.pt.mdx'))
    .filter((name) =>
      new RegExp(`^type: ${type}$`, 'm').test(readFileSync(join(DIR, name), 'utf8')),
    )
    .map((name) => name.replace(/\.pt\.mdx$/, ''))

export const ARTICLE_SLUG = slugsOfType('article')[0]
export const VIDEO_SLUG: string | undefined = slugsOfType('video')[0]
