import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PRODUCTION_URL, resolveSiteUrl } from './siteUrl'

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
    expect(readers).toEqual(['src/lib/utils/siteUrl.ts'])
  })
})

describe('resolveSiteUrl', () => {
  it('o domínio de produção é uma constante única', () => {
    expect(PRODUCTION_URL).toBe('https://paulocampos.dev.br')
    const holders = files('src')
      .filter((path) => /\.(ts|tsx)$/.test(path) && !path.endsWith('.test.ts'))
      .filter((path) => readFileSync(path, 'utf8').includes('paulocampos.dev.br'))
    expect(holders).toEqual(['src/lib/utils/siteUrl.ts'])
  })

  it('a variável explícita vence em qualquer ambiente', () => {
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: 'https://exemplo.dev',
        VERCEL_ENV: 'production',
        VERCEL_URL: 'deploy.vercel.app',
      }),
    ).toBe('https://exemplo.dev')
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: ' https://exemplo.dev ',
        VERCEL_ENV: 'preview',
        VERCEL_URL: 'deploy.vercel.app',
      }),
    ).toBe('https://exemplo.dev')
  })

  it('em produção na Vercel usa sempre o domínio próprio', () => {
    expect(resolveSiteUrl({ VERCEL_ENV: 'production', VERCEL_URL: 'portfolio.vercel.app' })).toBe(
      PRODUCTION_URL,
    )
  })

  it('em produção, um domínio de produção .vercel.app no projeto não troca o domínio próprio', () => {
    const env = {
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_PRODUCTION_URL: 'portfolio-paulo.vercel.app',
      VERCEL_URL: 'portfolio-abc.vercel.app',
    }
    expect(resolveSiteUrl(env)).toBe('https://paulocampos.dev.br')
  })

  it('não lê VERCEL_PROJECT_PRODUCTION_URL', () => {
    expect(readFileSync('src/lib/utils/siteUrl.ts', 'utf8')).not.toContain(
      'VERCEL_PROJECT_PRODUCTION_URL',
    )
  })

  it.each([['preview'], ['development']])('no ambiente %s da Vercel usa a URL do deploy', (env) => {
    expect(resolveSiteUrl({ VERCEL_ENV: env, VERCEL_URL: 'portfolio-git-dev.vercel.app' })).toBe(
      'https://portfolio-git-dev.vercel.app',
    )
  })

  it('VERCEL_URL em localhost é local, com http', () => {
    expect(resolveSiteUrl({ VERCEL_ENV: 'development', VERCEL_URL: 'localhost:3000' })).toBe(
      'http://localhost:3000',
    )
  })

  it.each([
    [{ NEXT_PUBLIC_SITE_URL: 'https://exemplo.dev/' }, 'https://exemplo.dev'],
    [{ NEXT_PUBLIC_SITE_URL: 'https://exemplo.dev//' }, 'https://exemplo.dev'],
    [{ VERCEL_ENV: 'preview', VERCEL_URL: 'deploy.vercel.app/' }, 'https://deploy.vercel.app'],
    [{ VERCEL_ENV: 'development', VERCEL_URL: 'localhost:3000/' }, 'http://localhost:3000'],
  ])('tira a barra final (%o)', (env, expected) => {
    expect(resolveSiteUrl(env)).toBe(expected)
  })

  it('fora da Vercel, sem a variável, cai em localhost para dev, testes e build local', () => {
    expect(resolveSiteUrl({})).toBe('http://localhost:3000')
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: '' })).toBe('http://localhost:3000')
  })

  it.each([
    [{}],
    [{ NEXT_PUBLIC_SITE_URL: ' ' }],
    [{ VERCEL_ENV: 'production' }],
    [{ VERCEL_ENV: 'preview' }],
    [{ VERCEL_ENV: 'preview', VERCEL_URL: '' }],
    [{ VERCEL_ENV: 'development' }],
  ])('nunca devolve vazio nem lança erro (%o)', (env) => {
    const url = resolveSiteUrl(env)
    expect(url).not.toBe('')
    expect(() => new URL(url)).not.toThrow()
  })
})
