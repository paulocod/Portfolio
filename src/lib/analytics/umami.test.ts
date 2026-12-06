import { describe, expect, it } from 'vitest'
import { resolveUmami, umamiEvent } from './umami'

const SITE = 'https://paulocampos.dev.br'

const env = (src?: string, id?: string, host?: string) => ({ src, id, host })

describe('resolveUmami', () => {
  it('com o endereço do script e o id, devolve a configuração com o domínio do site', () => {
    expect(resolveUmami(env('https://stats.exemplo.dev/script.js', 'abc-123'), SITE)).toEqual({
      src: 'https://stats.exemplo.dev/script.js',
      websiteId: 'abc-123',
      domains: 'paulocampos.dev.br',
    })
  })

  it('o domínio de coleta, quando existe, entra como hostUrl só com a origem', () => {
    expect(
      resolveUmami(
        env('https://cloud.exemplo.dev/script.js', 'abc', 'https://api.exemplo.dev/qualquer/coisa'),
        SITE,
      )?.hostUrl,
    ).toBe('https://api.exemplo.dev')
  })

  it.each([
    ['sem endereço', env(undefined, 'abc')],
    ['sem id', env('https://stats.exemplo.dev/script.js', undefined)],
    ['endereço vazio', env('  ', 'abc')],
    ['id vazio', env('https://stats.exemplo.dev/script.js', '  ')],
    ['endereço que não é URL', env('stats.exemplo.dev/script.js', 'abc')],
    ['endereço sem https', env('http://stats.exemplo.dev/script.js', 'abc')],
    ['coleta que não é URL', env('https://stats.exemplo.dev/script.js', 'abc', 'api')],
  ])('%s: fica desligado', (_, input) => {
    expect(resolveUmami(input, SITE)).toBeNull()
  })

  it('ignora espaços em volta dos valores', () => {
    expect(resolveUmami(env(' https://stats.exemplo.dev/script.js ', ' abc '), SITE)).toMatchObject(
      { src: 'https://stats.exemplo.dev/script.js', websiteId: 'abc' },
    )
  })
})

describe('umamiEvent', () => {
  it('sem propriedades, só o nome do evento', () => {
    expect(umamiEvent('contact-email-copy')).toEqual({ 'data-umami-event': 'contact-email-copy' })
  })

  it('cada propriedade vira um data-umami-event-<chave>', () => {
    expect(umamiEvent('contact-link', { rede: 'linkedin' })).toEqual({
      'data-umami-event': 'contact-link',
      'data-umami-event-rede': 'linkedin',
    })
  })
})
