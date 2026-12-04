import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config } from '../../proxy'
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
  const source = readFileSync('src/proxy.ts', 'utf8')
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

  it('o matcher é um literal, porque o Next não aceita valor importado', () => {
    expect(source).not.toMatch(/matcher:\s*[A-Za-z_]/)
    expect(source).toMatch(/matcher:\s*\[\s*'/)
  })
})

describe('layout', () => {
  const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

  it('valida o idioma antes de renderizar', () => {
    expect(layout).toContain('requireLocale(')
  })

  it('fixa o idioma da requisição depois de validar, para a página reescrita pelo proxy', () => {
    const validated = layout.indexOf('requireLocale(')
    const fixed = layout.indexOf('setRequestLocale(locale)')
    expect(fixed).toBeGreaterThan(validated)
    expect(layout).toMatch(/import \{[^}]*setRequestLocale[^}]*\} from 'next-intl\/server'/)
  })
})
