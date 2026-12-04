import { describe, expect, it } from 'vitest'
import { searchCrawlers, trainingCrawlers } from '../lib/seo/aiCrawlers'
import robots from './robots'

type Rule = {
  userAgent?: string | string[]
  allow?: string | string[]
  disallow?: string | string[]
}

const rules = (): Rule[] => {
  const { rules: raw } = robots()
  return Array.isArray(raw) ? raw : [raw]
}

const rulesFor = (agent: string) =>
  rules().filter((rule) => [rule.userAgent].flat().includes(agent))

describe('robots.txt e os rastreadores de IA', () => {
  it.each(trainingCrawlers)('%s, de treino, fica fora do site todo', (agent) => {
    const [rule] = rulesFor(agent)
    expect(rule?.disallow).toEqual('/')
    expect(rule?.allow).toBeUndefined()
  })

  it.each(searchCrawlers)(
    '%s, de busca com citação, entra e respeita as áreas internas',
    (agent) => {
      const [rule] = rulesFor(agent)
      expect(rule?.allow).toBe('/')
      expect(rule?.disallow).toEqual(['/api/', '/_next/'])
    },
  )

  it('nenhum rastreador está nas duas listas', () => {
    const overlap = searchCrawlers.filter((agent) => trainingCrawlers.includes(agent))
    expect(overlap).toEqual([])
  })

  it('a regra geral continua liberando o site, menos /api/ e /_next/', () => {
    const [rule] = rulesFor('*')
    expect(rule?.allow).toBe('/')
    expect(rule?.disallow).toEqual(['/api/', '/_next/'])
  })

  it('o sitemap continua declarado', () => {
    expect(robots().sitemap).toMatch(/\/sitemap\.xml$/)
  })
})
