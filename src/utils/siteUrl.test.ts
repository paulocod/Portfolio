import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

describe('URL do site', () => {
  it('a variável de ambiente é lida num só lugar', () => {
    const readers = files('src')
      .filter((path) => /\.(ts|tsx)$/.test(path) && !path.endsWith('.test.ts'))
      .filter((path) => readFileSync(path, 'utf8').includes('NEXT_PUBLIC_SITE_URL'))
    expect(readers).toEqual(['src/utils/siteUrl.ts'])
  })
})
