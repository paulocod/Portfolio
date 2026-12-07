import { describe, expect, it } from 'vitest'
import { buildCsp, cspDirectives } from '../../../headers.config.ts'

const UMAMI = { src: 'https://stats.exemplo.dev/script.js' }

const directive = (name: string, umami?: { src?: string; host?: string }) =>
  cspDirectives('production', undefined, umami).find(([key]) => key === name)?.[1] ?? []

describe('CSP sem o Umami', () => {
  it('é só self mais o WebAssembly da busca, nada de terceiros', () => {
    expect(buildCsp('production')).toBe(
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
        "style-src 'self'",
        "style-src-elem 'self'",
        "style-src-attr 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "media-src 'self'",
        'frame-src https://www.youtube-nocookie.com',
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
    )
  })

  it.each([undefined, {}, { src: '' }, { src: 'stats.exemplo.dev' }, { src: 'http://x.dev/s.js' }])(
    'endereço ausente ou inválido (%j) não muda nada',
    (umami) => {
      expect(buildCsp('production', undefined, umami)).toBe(buildCsp('production'))
    },
  )
})

describe('CSP com o Umami', () => {
  it('libera a origem do script em script-src e a mesma origem em connect-src', () => {
    expect(directive('script-src', UMAMI)).toContain('https://stats.exemplo.dev')
    expect(directive('connect-src', UMAMI)).toContain('https://stats.exemplo.dev')
  })

  it('com domínio de coleta próprio, connect-src usa ele e não a origem do script', () => {
    const umami = { ...UMAMI, host: 'https://api.exemplo.dev/qualquer' }
    expect(directive('connect-src', umami)).toContain('https://api.exemplo.dev')
    expect(directive('connect-src', umami)).not.toContain('https://stats.exemplo.dev')
    expect(directive('script-src', umami)).toContain('https://stats.exemplo.dev')
  })

  it('só script-src e connect-src mudam; o resto das diretivas continua igual', () => {
    const base = Object.fromEntries(cspDirectives('production'))
    const withUmami = Object.fromEntries(cspDirectives('production', undefined, UMAMI))
    for (const name of Object.keys(base))
      if (name !== 'script-src' && name !== 'connect-src')
        expect(withUmami[name]).toEqual(base[name])
  })

  it('convive com o Sentry em connect-src', () => {
    const sources = cspDirectives('production', 'https://k@o1.ingest.sentry.io/1', UMAMI).find(
      ([key]) => key === 'connect-src',
    )?.[1]
    expect(sources).toEqual(
      expect.arrayContaining([
        "'self'",
        'https://o1.ingest.sentry.io',
        'https://stats.exemplo.dev',
      ]),
    )
  })

  it('não libera curinga nem unsafe-eval em produção', () => {
    const csp = buildCsp('production', undefined, UMAMI)
    expect(csp).not.toContain('*')
    expect(csp).not.toMatch(/(?<!wasm-)unsafe-eval/)
  })

  it('libera só a compilação de WebAssembly, que a busca no texto exige', () => {
    expect(directive('script-src')).toContain("'wasm-unsafe-eval'")
    expect(directive('script-src')).not.toContain("'unsafe-eval'")
  })
})
