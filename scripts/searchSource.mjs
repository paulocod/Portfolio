import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const LOCALES = ['pt', 'en']
const APP = '.next/server/app'
const ROUTE_CACHE = '.next/server/route-cache/APP_PAGE'

const hasPosts = (dir) =>
  LOCALES.every((locale) => {
    const journal = join(dir, locale, 'journal')
    return existsSync(journal) && readdirSync(journal).some((file) => file.endsWith('.html'))
  })

const cachedSources = (root) => {
  const base = join(root, ROUTE_CACHE)
  if (!existsSync(base)) return []
  return readdirSync(base)
    .map((hash) => join(base, hash, '$'))
    .filter((dir) => existsSync(dir) && hasPosts(dir))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
}

export const resolveSearchSource = (root = process.cwd()) => {
  const app = join(root, APP)
  if (hasPosts(app)) return app
  const [cached] = cachedSources(root)
  if (cached) return cached
  throw new Error(
    `nenhuma fonte de posts para o índice de busca: procurei em ${APP} e em ${ROUTE_CACHE}/*/$ por {${LOCALES.join(',')}}/journal/*.html`,
  )
}

export const pagefindArgs = (source) => [
  '--site',
  source,
  '--glob',
  `{${LOCALES.join(',')}}/journal/*.html`,
  '--output-path',
  'public/pagefind',
]
