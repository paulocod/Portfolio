import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { redirects } from '../../redirects.config.mjs'
import { routing } from '../i18n/routing'

interface Redirect {
  source: string
  destination: string
  permanent: boolean
}

const rules = (await redirects()) as Redirect[]
const destinationOf = (source: string) => rules.find((rule) => rule.source === source)

describe('redirecionamentos de /lab e /escrita para o Journal', () => {
  it.each([
    ['/lab', '/en/journal'],
    ['/escrita', '/en/journal'],
    ['/:locale(en|pt)/lab', '/:locale/journal'],
    ['/:locale(en|pt)/escrita', '/:locale/journal'],
  ])('%s vai para %s', (source, destination) => {
    expect(destinationOf(source)?.destination).toBe(destination)
  })

  it('todos são permanentes, o que o Next serve como 308', () => {
    expect(rules.length).toBe(4)
    for (const rule of rules) expect(rule.permanent).toBe(true)
  })

  it('sem prefixo de idioma o destino é o idioma padrão, porque o site não detecta idioma em caminho sem prefixo', () => {
    for (const rule of rules.filter((item) => !item.source.includes(':locale'))) {
      expect(rule.destination).toBe(`/${routing.defaultLocale}/journal`)
    }
  })

  it('o next.config usa a lista', () => {
    const config = readFileSync('next.config.mjs', 'utf8')
    expect(config).toContain("import { redirects } from './redirects.config.mjs'")
    expect(config).toMatch(/^\s+redirects,$/m)
  })
})
