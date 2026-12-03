import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('layout de [locale]', () => {
  const source = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

  it('pré-renderiza os dois idiomas com generateStaticParams', () => {
    expect(source).toContain(
      'export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))',
    )
  })

  it('recusa idioma fora da lista com dynamicParams = false', () => {
    expect(source).toContain('export const dynamicParams = false')
  })
})

describe('páginas estáticas de [locale]', () => {
  it.each(['page', 'sobre/page', 'experiencia/page', 'contato/page'])(
    '%s fixa o idioma da requisição antes de renderizar',
    (route) => {
      const source = readFileSync(`src/app/[locale]/${route}.tsx`, 'utf8')
      expect(source).toContain('setRequestLocale(requireLocale(')
    },
  )
})
