import { describe, expect, it } from 'vitest'
import { config } from '@/proxy'
import { requireLocale } from './requireLocale'

describe('requireLocale', () => {
  it.each(['en', 'pt'])('devolve %s', (locale) => {
    expect(requireLocale(locale)).toBe(locale)
  })

  it.each(['xx', 'pt-BR', '', 'EN'])('responde 404 para %s', (locale) => {
    let error: { digest?: string } | undefined
    try {
      requireLocale(locale)
    } catch (caught) {
      error = caught as { digest?: string }
    }
    expect(error?.digest).toContain('404')
  })
})

describe('matcher do proxy', () => {
  const [everything, localized] = config.matcher
  const patterns = [
    new RegExp(`^${everything}$`),
    new RegExp(`^${localized.replace('/:path*', '(?:/.*)?')}$`),
  ]
  const handled = (pathname: string) => patterns.some((pattern) => pattern.test(pathname))

  it.each([
    '/',
    '/pt',
    '/en/sobre',
    '/xx',
    '/projetos',
    '/sobre',
    '/pt/xx/yy',
    '/pt/projetos/inexistente',
  ])('trata %s', (pathname) => {
    expect(handled(pathname)).toBe(true)
  })

  it.each(['/pt/xx.php', '/en/a.b/c', '/pt/sobre.', '/pt/projetos/foo.bar', '/en/wp-login.php'])(
    'trata %s, porque abaixo do prefixo de idioma só existe página ou 404',
    (pathname) => {
      expect(handled(pathname)).toBe(true)
    },
  )

  it.each([
    '/_next/image',
    '/_next/static/chunks/a.js',
    '/_vercel/insights/view',
    '/_vercel/speed-insights/script.js',
    '/robots.txt',
    '/sitemap.xml',
    '/icon.svg',
    '/apple-icon.png',
    '/favicon.ico',
    '/imgs/grid-home.svg',
  ])('deixa %s de fora', (pathname) => {
    expect(handled(pathname)).toBe(false)
  })
})
