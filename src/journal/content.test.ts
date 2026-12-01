import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getPostSlugs, getPosts } from './posts'

describe('conteúdo do Journal', () => {
  it('cada post publicado existe em pt e en, com o mesmo tipo, assunto e data', () => {
    const pt = getPosts('pt')
    const en = getPosts('en')
    expect(pt.length).toBeGreaterThanOrEqual(5)
    expect(en.map((post) => post.slug)).toEqual(pt.map((post) => post.slug))
    for (const [index, post] of pt.entries()) {
      expect(en[index]).toMatchObject({ type: post.type, subject: post.subject, date: post.date })
      expect(en[index].title).not.toBe(post.title)
    }
  })

  it('os exemplos migrados do Lab são artigos e vídeos, nunca o tipo lab', () => {
    const types = new Set(getPosts('pt').map((post) => post.type))
    expect([...types].sort()).toEqual(['article', 'video'])
  })

  it('só há arquivos .pt.mdx, .en.mdx e os dados de autor e assunto na pasta', () => {
    for (const name of readdirSync('content/journal'))
      expect(name).toMatch(/^(?:[a-z0-9-]+\.(?:pt|en)\.mdx|authors\.json|subjects\.json)$/)
    expect(getPostSlugs().length).toBe(getPosts('pt').length)
  })

  it('todo post de exemplo cita ao menos um link https', () => {
    for (const post of [...getPosts('pt'), ...getPosts('en')]) {
      expect(post.links.length).toBeGreaterThan(0)
      for (const link of post.links) expect(link.url).toMatch(/^https:\/\//)
    }
  })
})
