import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { filterProjects, PROJECT_THEMES, parseProjectsQuery, pickFeatured } from './projectsQuery'

const projects = getProjects('pt')

describe('parseProjectsQuery', () => {
  it('sem parâmetros fica em grade e com todos os temas', () => {
    expect(parseProjectsQuery({})).toEqual({ view: 'grade', theme: null })
  })

  it('lê a vista e o tema da URL', () => {
    expect(parseProjectsQuery({ vista: 'lista', tema: 'mobile' })).toEqual({
      view: 'lista',
      theme: 'mobile',
    })
    expect(parseProjectsQuery({ vista: 'grade', tema: 'open-source' })).toEqual({
      view: 'grade',
      theme: 'open-source',
    })
  })

  it('valor inválido, repetido ou tema sem chip cai em grade e em todos', () => {
    expect(parseProjectsQuery({ vista: 'mosaico', tema: 'lab' })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ vista: ['lista', 'grade'], tema: ['mobile'] })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ tema: '' })).toEqual({ view: 'grade', theme: null })
    expect(parseProjectsQuery({ tema: 'iot' })).toEqual({ view: 'grade', theme: null })
  })
})

describe('temas', () => {
  it('são backend, mobile, open-source e comunidade, e todo tema tem projeto', () => {
    expect(PROJECT_THEMES).toEqual(['backend', 'mobile', 'open-source', 'comunidade'])
    for (const theme of PROJECT_THEMES)
      expect(filterProjects(projects, theme).length).toBeGreaterThan(0)
  })

  it('filtra pelo tema e mantém a ordem', () => {
    expect(filterProjects(projects, 'backend').map(({ slug }) => slug)).toEqual([
      'rentbrella',
      'busca-inhire',
      'assinatura-1doc',
    ])
    expect(filterProjects(projects, 'mobile').map(({ slug }) => slug)).toEqual([
      'app-1doc',
      'jacto-connect',
    ])
    expect(filterProjects(projects, 'open-source').map(({ slug }) => slug)).toEqual([
      'duck-tools',
      'ztl',
    ])
    expect(filterProjects(projects, 'comunidade').map(({ slug }) => slug)).toEqual(['devmenthors'])
  })

  it('sem tema, mostra todos', () => {
    expect(filterProjects(projects, null)).toHaveLength(projects.length)
  })
})

describe('destaque da grade', () => {
  it('é o primeiro projeto marcado como destaque', () => {
    expect(pickFeatured(projects)?.slug).toBe('duck-tools')
    expect(pickFeatured(filterProjects(projects, 'backend'))?.slug).toBe('rentbrella')
  })

  it('sem projeto marcado, é o primeiro da lista', () => {
    expect(pickFeatured(filterProjects(projects, 'mobile'))?.slug).toBe('app-1doc')
  })

  it('não depende de tipo: serve para qualquer projeto marcado ou da lista', () => {
    const items = [
      { slug: 'a', featured: false },
      { slug: 'b', featured: true },
    ]
    expect(pickFeatured(items)?.slug).toBe('b')
    expect(pickFeatured(items.map((item) => ({ ...item, featured: false })))?.slug).toBe('a')
  })

  it('sem projetos, não há destaque', () => {
    expect(pickFeatured([])).toBeUndefined()
  })
})
