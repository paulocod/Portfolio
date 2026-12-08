import { describe, expect, it } from 'vitest'
import { createJournal, getPost, getPostSlugs } from '@/features/journal/lib/posts'
import { siteUrl } from '@/lib/utils/siteUrl'

const route = () => import('./route')

const call = async (locale: string, slug: string) =>
  (await route()).GET(new Request('http://localhost'), {
    params: Promise.resolve({ locale, slug }),
  })

describe('rota do post em markdown', () => {
  it('é estática, com um caminho por idioma e post', async () => {
    const module = await route()
    expect(module.dynamic).toBe('force-static')
    expect(module.dynamicParams).toBe(false)
    const params = await module.generateStaticParams()
    expect(params).toHaveLength(getPostSlugs().length * 2)
    expect(params).toContainEqual({ locale: 'pt', slug: getPostSlugs()[0] })
  })

  it.each(['pt', 'en'])('em %s, responde text/markdown com o título e sem JSX', async (locale) => {
    const slug = getPostSlugs()[0]
    const post = await getPost(locale as 'pt' | 'en', slug)
    const response = await call(locale, slug)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    const text = await response.text()
    expect(text.startsWith(`# ${post?.title}\n`)).toBe(true)
    expect(text).not.toMatch(/<Figure/)
  })

  it('as imagens saem com a URL absoluta do site', async () => {
    const text = await (await call('pt', '10-conceitos-modernos-em-javascript')).text()
    expect(text).toContain(`](${siteUrl}/imgs/journal/10-conceitos-modernos-javascript.jpeg)`)
    expect(text).toContain('*por iftikharalam, em vecteezy.com*')
  })

  it('o vídeo traz o endereço do YouTube', async () => {
    const text = createJournal('src/features/journal/fixtures/video').getPostMarkdown(
      'pt',
      'entrega-pelo-menos-uma-vez',
      siteUrl,
    )
    expect(text).toMatch(/<https:\/\/www\.youtube\.com\/watch\?v=[\w-]+>/)
  })

  it.each([
    ['pt', 'nao-existe'],
    ['xx', getPostSlugs()[0]],
    ['pt', '../feed'],
  ])('%s/%s: 404', async (locale, slug) => {
    expect((await call(locale, slug)).status).toBe(404)
  })
})
