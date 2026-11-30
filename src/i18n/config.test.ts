import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import { isLocale, routing } from './routing'

const keys = (value: Record<string, unknown>, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    child !== null && typeof child === 'object'
      ? keys(child as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )

describe('roteamento', () => {
  it('tem inglês e português, com inglês como padrão e prefixo sempre', () => {
    expect([...routing.locales]).toEqual(['en', 'pt'])
    expect(routing.defaultLocale).toBe('en')
    expect(routing.localePrefix).toBe('always')
  })

  it('os hreflang ficam só no head, sem os links do middleware', () => {
    expect(routing.alternateLinks).toBe(false)
  })

  it.each([
    ['en', true],
    ['pt', true],
    ['xx', false],
    ['pt-BR', false],
    ['', false],
    [undefined, false],
  ])('isLocale(%s) é %s', (value, expected) => {
    expect(isLocale(value)).toBe(expected)
  })
})

describe('uma só configuração de i18n', () => {
  it.each(['i18n.ts', 'i18n/request.ts', 'src/i18n.ts'])('%s não existe mais', (path) => {
    expect(existsSync(path)).toBe(false)
  })

  it('src/i18n/request.ts existe e usa requestLocale', () => {
    const source = readFileSync('src/i18n/request.ts', 'utf8')
    expect(source).toContain('requestLocale')
    expect(source).not.toMatch(/\(\{\s*locale\s*\}\)/)
  })

  it('o plugin usa o caminho padrão, sem apontar para um arquivo antigo', () => {
    const config = readFileSync('next.config.mjs', 'utf8')
    expect(config).toMatch(/createNextIntlPlugin\(\s*\)/)
  })
})

describe('layout usa a configuração única', () => {
  const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')

  it('não importa os JSON de mensagens por conta própria', () => {
    expect(layout).not.toMatch(/messages\/(en|pt)\.json/)
  })

  it('o provider herda mensagens e idioma do request.ts', () => {
    expect(layout).not.toMatch(/<NextIntlClientProvider[^>]*\b(messages|locale)=/)
  })
})

describe('mensagens', () => {
  it('pt e en têm exatamente as mesmas chaves', () => {
    expect(keys(pt).sort()).toEqual(keys(en).sort())
  })

  it('o request tipa as mensagens para uma chave faltando quebrar o build', () => {
    const source = readFileSync('src/i18n/request.ts', 'utf8')
    expect(source).toMatch(/Record<Locale,\s*Messages>/)
  })
})
