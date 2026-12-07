import type { BodySearchEngine, BodySearchLoader } from './bodySearch'

export const PAGEFIND_ENTRY = '/pagefind/pagefind.js'

let engine: Promise<BodySearchEngine> | undefined

export const loadPagefind: BodySearchLoader = () => {
  engine ??= import(/* webpackIgnore: true */ PAGEFIND_ENTRY).catch((error) => {
    engine = undefined
    throw error
  })
  return engine
}
