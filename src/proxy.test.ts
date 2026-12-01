import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { getCaseSlugs } from './content/projects'
import proxy from './proxy'

const call = async (path: string) => proxy(new NextRequest(`http://localhost${path}`))

describe('proxy', () => {
  it.each(['/pt/sobre', '/en/projetos', `/pt/projetos/${getCaseSlugs()[0]}`, '/en/journal'])(
    'deixa %s seguir para a página',
    async (path) => {
      const response = await call(path)
      expect(response.status).toBe(200)
      expect(response.headers.get('x-middleware-rewrite') ?? '').not.toContain('nao-encontrada')
    },
  )

  it('a raiz continua indo para o idioma', async () => {
    const response = await call('/')
    expect([307, 308]).toContain(response.status)
    expect(response.headers.get('location')).toMatch(/\/(en|pt)$/)
  })

  it.each([
    ['/pt/xx', '/pt/nao-encontrada'],
    ['/en/projetos/inexistente', '/en/nao-encontrada'],
    ['/xx', '/en/nao-encontrada'],
    ['/projetos', '/en/nao-encontrada'],
    ['/pt/nao-encontrada', '/pt/nao-encontrada'],
  ])('reescreve %s para %s com status 404', async (path, target) => {
    const response = await call(path)
    expect(response.status).toBe(404)
    expect(response.headers.get('x-middleware-rewrite')).toBe(`http://localhost${target}`)
  })

  it('a 404 não é indexada', async () => {
    const response = await call('/pt/xx')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
  })
})
