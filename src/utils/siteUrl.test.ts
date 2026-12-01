import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolveSiteUrl } from './siteUrl'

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

describe('resolveSiteUrl', () => {
  it('usa a variável quando ela existe', () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://exemplo.dev', VERCEL: '1' })).toBe(
      'https://exemplo.dev',
    )
  })

  it('fora da Vercel, sem a variável, cai em localhost para dev, testes e build local', () => {
    expect(resolveSiteUrl({})).toBe('http://localhost:3000')
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: '' })).toBe('http://localhost:3000')
  })

  it('na Vercel, sem a variável, falha com mensagem clara em vez de publicar localhost', () => {
    expect(() => resolveSiteUrl({ VERCEL: '1' })).toThrow(/NEXT_PUBLIC_SITE_URL/)
    expect(() => resolveSiteUrl({ VERCEL: '1', NEXT_PUBLIC_SITE_URL: ' ' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })
})
