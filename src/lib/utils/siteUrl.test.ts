import { afterEach, describe, expect, it, vi } from 'vitest'
import { PRODUCTION_URL, resolveSiteUrl } from './siteUrl'

const siteUrlWith = async (env: Record<string, string>) => {
  for (const name of ['NEXT_PUBLIC_SITE_URL', 'VERCEL_ENV', 'VERCEL_URL'])
    vi.stubEnv(name, env[name] ?? '')
  vi.resetModules()
  return (await import('./siteUrl')).siteUrl
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('siteUrl do processo', () => {
  it('em produção na Vercel é o domínio próprio', async () => {
    expect(await siteUrlWith({ VERCEL_ENV: 'production', VERCEL_URL: 'x.vercel.app' })).toBe(
      'https://paulocampos.dev.br',
    )
  })

  it('no preview é a URL do deploy', async () => {
    expect(await siteUrlWith({ VERCEL_ENV: 'preview', VERCEL_URL: 'x-git-dev.vercel.app' })).toBe(
      'https://x-git-dev.vercel.app',
    )
  })

  it('a variável explícita vence e perde a barra final', async () => {
    expect(
      await siteUrlWith({
        NEXT_PUBLIC_SITE_URL: 'https://exemplo.dev/',
        VERCEL_ENV: 'production',
        VERCEL_URL: 'x.vercel.app',
      }),
    ).toBe('https://exemplo.dev')
  })

  it('sem nada, é localhost', async () => {
    expect(await siteUrlWith({})).toBe('http://localhost:3000')
  })
})

describe('resolveSiteUrl', () => {
  it('o domínio de produção é uma constante única', () => {
    expect(PRODUCTION_URL).toBe('https://paulocampos.dev.br')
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
