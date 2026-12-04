import { describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import request from './request'
import { isLocale, routing } from './routing'

vi.mock('next-intl/server', async (original) => ({
  ...(await original<object>()),
  getRequestConfig: (create: unknown) => create,
}))

type RequestConfig = { locale: string; messages: unknown; timeZone: string }

const resolveRequest = (requested: string | undefined) =>
  (
    request as unknown as (input: {
      requestLocale: Promise<string | undefined>
    }) => Promise<RequestConfig>
  )({
    requestLocale: Promise.resolve(requested),
  })

describe('roteamento', () => {
  it('tem inglês e português, com inglês como padrão e prefixo sempre', () => {
    expect([...routing.locales]).toEqual(['en', 'pt'])
    expect(routing.defaultLocale).toBe('en')
    expect(routing.localePrefix).toBe('always')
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

describe('configuração da requisição', () => {
  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)('o idioma %s pedido na URL traz as mensagens dele', async (locale, messages) => {
    const resolved = await resolveRequest(locale)
    expect(resolved.locale).toBe(locale)
    expect(resolved.messages).toBe(messages)
  })

  it.each([['xx'], ['pt-BR'], [''], [undefined]])(
    'um idioma que o site não tem (%s) cai no padrão, em inglês',
    async (requested) => {
      const resolved = await resolveRequest(requested)
      expect(resolved.locale).toBe('en')
      expect(resolved.messages).toBe(en)
    },
  )

  it('fixa o fuso de São Paulo', async () => {
    expect((await resolveRequest('pt')).timeZone).toBe('America/Sao_Paulo')
  })
})
