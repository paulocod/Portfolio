import { beforeEach, describe, expect, it, vi } from 'vitest'

const getLocale = vi.fn<() => Promise<string>>()

vi.mock('next-intl/server', () => ({ getLocale: () => getLocale() }))
vi.mock('./rubik', () => ({ rubikGlitch: { className: 'rubik' } }))
vi.mock('./NotFoundPage', () => ({ default: () => null }))

const { generateMetadata } = await import('../app/[locale]/not-found')
const { routing } = await import('../i18n/routing')
const { pageTitle } = await import('../i18n/titles')

describe('título da 404', () => {
  beforeEach(() => getLocale.mockReset())

  it('em português, diz que a página não foi encontrada', async () => {
    getLocale.mockResolvedValue('pt')
    expect((await generateMetadata()).title).toBe('Página não encontrada · Paulo Campos')
  })

  it('em inglês, o mesmo em inglês', async () => {
    getLocale.mockResolvedValue('en')
    expect((await generateMetadata()).title).toBe('Page not found · Paulo Campos')
  })

  it('com um idioma desconhecido, cai no padrão do site', async () => {
    getLocale.mockResolvedValue('xx')
    expect((await generateMetadata()).title).toBe(
      pageTitle(routing.defaultLocale, { key: 'notFound' }),
    )
  })
})
