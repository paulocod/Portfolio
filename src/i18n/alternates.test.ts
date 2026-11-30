import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { siteUrl } from '../utils/siteUrl'
import { buildAlternates } from './alternates'
import { localizedMetadata } from './localizedMetadata'
import { routing } from './routing'

const SITE = 'https://exemplo.dev'

describe('buildAlternates', () => {
  it('o canonical é a própria página, no idioma dela', () => {
    expect(buildAlternates(SITE, 'pt').canonical).toBe('https://exemplo.dev/pt')
    expect(buildAlternates(SITE, 'en').canonical).toBe('https://exemplo.dev/en')
  })

  it('há um hreflang para cada idioma e um x-default no idioma padrão', () => {
    const { languages } = buildAlternates(SITE, 'pt')
    expect(Object.keys(languages).sort()).toEqual([...routing.locales, 'x-default'].sort())
    expect(languages.en).toBe('https://exemplo.dev/en')
    expect(languages.pt).toBe('https://exemplo.dev/pt')
    expect(languages['x-default']).toBe('https://exemplo.dev/en')
  })

  it('os mesmos hreflang valem em qualquer idioma da página', () => {
    expect(buildAlternates(SITE, 'en').languages).toEqual(buildAlternates(SITE, 'pt').languages)
  })

  it('mantém o caminho da página em todos os idiomas', () => {
    const { canonical, languages } = buildAlternates(SITE, 'pt', '/projetos')
    expect(canonical).toBe('https://exemplo.dev/pt/projetos')
    expect(languages.en).toBe('https://exemplo.dev/en/projetos')
    expect(languages['x-default']).toBe('https://exemplo.dev/en/projetos')
  })

  it('aceita caminho sem barra inicial e site com barra final', () => {
    expect(buildAlternates('https://exemplo.dev/', 'en', 'sobre').canonical).toBe(
      'https://exemplo.dev/en/sobre',
    )
  })

  it('não duplica barras para a raiz', () => {
    expect(buildAlternates(SITE, 'en', '/').canonical).toBe('https://exemplo.dev/en')
  })
})

describe('localizedMetadata', () => {
  const params = (locale: string) => Promise.resolve({ locale })

  it.each(['en', 'pt'] as const)('a página em %s declara o próprio canonical', async (locale) => {
    const metadata = await localizedMetadata(params(locale), '', { key: 'home' })
    expect(metadata.alternates?.canonical).toBe(`${siteUrl.replace(/\/+$/, '')}/${locale}`)
  })

  it('mantém o caminho da página', async () => {
    const metadata = await localizedMetadata(params('pt'), '/projetos', { key: 'projects' })
    expect(metadata.alternates?.canonical).toMatch(/\/pt\/projetos$/)
    expect(metadata.alternates?.languages).toHaveProperty('x-default')
  })

  it('responde 404 para idioma inválido', async () => {
    await expect(localizedMetadata(params('xx'), '', { key: 'home' })).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    })
  })
})

describe('home', () => {
  const page = readFileSync('src/app/[locale]/page.tsx', 'utf8')

  it('usa localizedMetadata com os params da rota, sem idioma fixo', () => {
    expect(page).toContain("localizedMetadata(params, '', { key: 'home' })")
    expect(page).not.toContain('buildAlternates(')
  })
})
