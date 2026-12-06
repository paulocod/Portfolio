import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { getPostSlugs } from './features/journal/lib/posts'
import { getProjects } from './lib/content/projects'
import proxy from './proxy'

const call = async (path: string) => proxy(new NextRequest(`http://localhost${path}`))

describe('proxy', () => {
  it.each(['/pt/sobre', '/en/projetos', '/en/journal'])(
    'deixa %s seguir para a página',
    async (path) => {
      const response = await call(path)
      expect(response.status).toBe(200)
      expect(response.headers.get('x-middleware-rewrite') ?? '').not.toContain('nao-encontrada')
    },
  )

  describe('versão em markdown do post', () => {
    const slug = getPostSlugs()[0]

    it.each(['pt', 'en'])('reescreve /%s/journal/<slug>.md para a rota interna', async (locale) => {
      const response = await call(`/${locale}/journal/${slug}.md`)
      expect(response.headers.get('x-middleware-rewrite')).toBe(
        `http://localhost/${locale}/journal/${slug}/markdown`,
      )
      expect(response.headers.get('x-robots-tag')).toBeNull()
    })

    it('slug inexistente não reescreve para a rota interna', async () => {
      const response = await call('/pt/journal/nao-existe.md')
      expect(response.headers.get('x-middleware-rewrite') ?? '').not.toContain('/markdown')
    })

    it.each(['pt', 'en'])(
      'o caminho interno de /%s não é público: vai para a 404',
      async (locale) => {
        const response = await call(`/${locale}/journal/${slug}/markdown`)
        expect(response.headers.get('x-middleware-rewrite')).toBe(
          `http://localhost/${locale}/nao-encontrada`,
        )
        expect(response.headers.get('x-robots-tag')).toBe('noindex')
      },
    )
  })

  it('a raiz continua indo para o idioma', async () => {
    const response = await call('/')
    expect([307, 308]).toContain(response.status)
    expect(response.headers.get('location')).toMatch(/\/(en|pt)$/)
  })

  it.each(['/pt/xx', '/en/projetos/inexistente', '/pt/nao-encontrada'])(
    'deixa %s seguir sem reescrever, para o Next responder 404',
    async (path) => {
      const response = await call(path)
      expect(response.headers.get('x-middleware-rewrite')).toBeNull()
      expect(response.headers.get('x-middleware-next')).toBe('1')
    },
  )

  it.each([
    ['/xx', '/en/nao-encontrada'],
    ['/projetos', '/en/nao-encontrada'],
  ])('reescreve %s sem prefixo de idioma para %s, que não tem rota', async (path, target) => {
    const response = await call(path)
    expect(response.headers.get('x-middleware-rewrite')).toBe(`http://localhost${target}`)
  })

  it.each([
    ['/pt/xx', 'pt'],
    ['/en/projetos/inexistente', 'en'],
    [`/pt/projetos/${getProjects('pt')[0].slug}`, 'pt'],
    ['/xx', 'en'],
  ])('manda o idioma de %s para a 404 global em x-site-locale', async (path, locale) => {
    const response = await call(path)
    expect(response.headers.get('x-middleware-request-x-site-locale')).toBe(locale)
  })

  it('a 404 não é indexada', async () => {
    const response = await call('/pt/xx')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
  })

  it.each([
    ['pt-BR,pt;q=0.9', '/pt'],
    ['en-US,en;q=0.9', '/en'],
  ])('a raiz com Accept-Language %s vai para %s', async (language, target) => {
    const response = await proxy(
      new NextRequest('http://localhost/', { headers: { 'accept-language': language } }),
    )
    expect([307, 308]).toContain(response.status)
    expect(new URL(response.headers.get('location') ?? '').pathname).toBe(target)
  })

  it.each(['/pt/xx', '/xx'])('a 404 de %s também não é indexada', async (path) => {
    expect((await call(path)).headers.get('x-robots-tag')).toBe('noindex')
  })

  it.each(['/pt/sobre', '/en/journal'])(
    'a página %s não leva noindex nem idioma da 404',
    async (path) => {
      const response = await call(path)
      expect(response.headers.get('x-robots-tag')).toBeNull()
      expect(response.headers.get('x-middleware-request-x-site-locale')).toBeNull()
    },
  )
})
