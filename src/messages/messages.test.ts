import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { routing } from '../lib/i18n/routing'
import { messages } from '.'

const DIR = 'src/messages'

const keys = (value: Record<string, unknown>, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    child !== null && typeof child === 'object'
      ? keys(child as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )

const files = (locale: string) =>
  existsSync(`${DIR}/${locale}`)
    ? readdirSync(`${DIR}/${locale}`)
        .filter((name) => name.endsWith('.json'))
        .sort()
    : []

const namespaces = (locale: string) => files(locale).map((name) => name.replace(/\.json$/, ''))

const read = (locale: string, namespace: string) =>
  JSON.parse(readFileSync(`${DIR}/${locale}/${namespace}.json`, 'utf8')) as Record<string, unknown>

describe('mensagens por namespace', () => {
  it('cada idioma tem a própria pasta com pelo menos um namespace', () => {
    for (const locale of routing.locales) expect(files(locale).length).toBeGreaterThan(0)
  })

  it('pt e en têm os mesmos namespaces', () => {
    expect(namespaces('pt')).toEqual(namespaces('en'))
  })

  it.each(namespaces('pt').length > 0 ? namespaces('pt') : ['(nenhum)'])(
    '%s tem exatamente as mesmas chaves em pt e en, em todos os níveis',
    (namespace) => {
      expect(keys(read('pt', namespace)).sort()).toEqual(keys(read('en', namespace)).sort())
    },
  )

  it.each(routing.locales)('em %s, nenhum namespace se repete entre arquivos', (locale) => {
    const lower = namespaces(locale).map((name) => name.toLowerCase())
    expect(new Set(lower).size).toBe(lower.length)
  })

  it.each(routing.locales)('em %s, o objeto juntado tem um namespace por arquivo', (locale) => {
    expect(Object.keys(messages[locale]).sort()).toEqual(namespaces(locale))
  })

  it.each(routing.locales)('em %s, cada namespace juntado é o conteúdo do arquivo', (locale) => {
    for (const namespace of namespaces(locale)) {
      expect(messages[locale][namespace as keyof (typeof messages)[typeof locale]]).toEqual(
        read(locale, namespace),
      )
    }
  })
})

describe('carregamento das mensagens', () => {
  it('não há mais JSON de idioma inteiro na raiz de src/messages', () => {
    const roots = readdirSync(DIR).filter((name) => name.endsWith('.json'))
    expect(roots).toEqual([])
  })

  it.each(['src/lib/i18n/request.ts', 'src/lib/i18n/titles.ts'])(
    '%s lê o objeto juntado, sem importar um JSON de idioma',
    (path) => {
      const source = readFileSync(path, 'utf8')
      expect(source).toMatch(/from '\.\.\/\.\.\/messages'/)
      expect(source).not.toMatch(/messages\/[^']*\.json/)
    },
  )
})

describe('nome da seção de artigos e vídeos', () => {
  const values = (value: unknown): string[] =>
    typeof value === 'string'
      ? [value]
      : value !== null && typeof value === 'object'
        ? Object.values(value).flatMap(values)
        : []

  it('em português o texto visível diz Conteúdo, e não Journal, fora da Home', () => {
    for (const namespace of namespaces('pt').filter((name) => name !== 'Home')) {
      for (const text of values(read('pt', namespace))) {
        expect(text, `pt/${namespace}: ${text}`).not.toMatch(/journal/i)
      }
    }
    expect(read('pt', 'Layout')).toMatchObject({ Nav: { journal: 'Conteúdo' } })
    expect(read('pt', 'Journal')).toMatchObject({ Title: 'Conteúdo' })
  })

  it('em inglês continua Journal', () => {
    expect(read('en', 'Layout')).toMatchObject({ Nav: { journal: 'Journal' } })
    expect(read('en', 'Journal')).toMatchObject({ Title: 'Journal' })
  })
})
