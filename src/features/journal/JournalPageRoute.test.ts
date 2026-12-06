import { describe, expect, it } from 'vitest'
import { getPosts } from '@/features/journal/lib/posts'

const load = () => import('@/app/[locale]/journal/pagina/[page]/page')

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404'

const props = (locale: string, page: string, searchParams: Record<string, string> = {}) => ({
  params: Promise.resolve({ locale, page }),
  searchParams: Promise.resolve(searchParams),
})

describe('rota /journal/pagina/[page] com os posts de hoje', () => {
  it('a página 1 manda para /journal, com a consulta, em redirecionamento permanente', async () => {
    const page = await load()
    await expect(page.default(props('pt', '1', { tipo: 'artigo' }))).rejects.toMatchObject({
      digest: expect.stringMatching(/^NEXT_REDIRECT;replace;\/pt\/journal\?tipo=artigo;308;/),
    })
  })

  it('a página 2 não existe, porque os posts de hoje cabem numa página só', async () => {
    const page = await load()
    expect(getPosts('pt').length).toBeLessThanOrEqual(20)
    await expect(page.default(props('pt', '2'))).rejects.toThrow(NOT_FOUND)
    await expect(page.generateMetadata(props('en', '2'))).rejects.toThrow(NOT_FOUND)
  })

  it.each(['0', '-1', '02', '1.5', 'abc'])('o número %j dá 404', async (raw) => {
    const page = await load()
    await expect(page.default(props('pt', raw))).rejects.toThrow(NOT_FOUND)
    await expect(page.generateMetadata(props('pt', raw))).rejects.toThrow(NOT_FOUND)
  })

  it('idioma desconhecido dá 404', async () => {
    const page = await load()
    await expect(page.default(props('fr', '2'))).rejects.toThrow(NOT_FOUND)
    await expect(page.generateMetadata(props('fr', '2'))).rejects.toThrow(NOT_FOUND)
  })
})
