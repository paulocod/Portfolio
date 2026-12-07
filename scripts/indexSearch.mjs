import { spawnSync } from 'node:child_process'
import { pagefindArgs, resolveSearchSource } from './searchSource.mjs'

const source = resolveSearchSource()
process.stdout.write(`Fonte do índice: ${source}\n`)
const result = spawnSync('pagefind', pagefindArgs(source), { stdio: 'inherit' })
process.exit(result.status ?? 1)
