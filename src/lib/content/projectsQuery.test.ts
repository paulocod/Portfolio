import { describe, expect, it } from 'vitest'
import { getProjects } from '@/lib/content/projects'
import { filterProjects, PROJECT_THEMES, parseProjectsQuery, pickFeatured } from './projectsQuery'

const projects = getProjects('pt')

describe('parseProjectsQuery', () => {
  it('sem parâmetros fica em grade e com todos os temas', () => {
    expect(parseProjectsQuery({})).toEqual({ view: 'grade', theme: null })
  })

  it('lê a vista e o tema da URL', () => {
    expect(parseProjectsQuery({ vista: 'lista', tema: 'iot' })).toEqual({
      view: 'lista',
      theme: 'iot',
    })
    expect(parseProjectsQuery({ vista: 'grade', tema: 'infra' })).toEqual({
      view: 'grade',
      theme: 'infra',
    })
  })

  it('valor inválido, repetido ou tema sem chip cai em grade e em todos', () => {
    expect(parseProjectsQuery({ vista: 'mosaico', tema: 'lab' })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ vista: ['lista', 'grade'], tema: ['iot'] })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ tema: '' })).toEqual({ view: 'grade', theme: null })
    expect(parseProjectsQuery({ tema: 'open-source' })).toEqual({ view: 'grade', theme: null })
  })
})

describe('temas', () => {
  it('são backend, iot e infra, na ordem do desenho, e todo tema tem projeto', () => {
    expect(PROJECT_THEMES).toEqual(['backend', 'iot', 'infra'])
    for (const theme of PROJECT_THEMES)
      expect(filterProjects(projects, theme).length).toBeGreaterThan(0)
  })

  it('filtra pelo tema e mantém a ordem', () => {
    expect(filterProjects(projects, 'infra').map(({ slug }) => slug)).toEqual([
      'infra-como-codigo',
      'pipelines-de-entrega',
    ])
    expect(filterProjects(projects, 'backend').map(({ slug }) => slug)).toEqual([
      'plataforma-de-servicos',
      'pagamentos-e-cobranca',
    ])
    expect(filterProjects(projects, 'iot').map(({ slug }) => slug)).toEqual(['rede-de-maquinas'])
  })

  it('sem tema, mostra todos', () => {
    expect(filterProjects(projects, null)).toHaveLength(projects.length)
  })
})

describe('destaque da grade', () => {
  it('é o primeiro projeto marcado como destaque', () => {
    expect(pickFeatured(projects)?.slug).toBe('plataforma-de-servicos')
    expect(pickFeatured(filterProjects(projects, 'iot'))?.slug).toBe('rede-de-maquinas')
  })

  it('sem projeto marcado, é o primeiro da lista', () => {
    expect(pickFeatured(filterProjects(projects, 'infra'))?.slug).toBe('infra-como-codigo')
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
