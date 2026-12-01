import { describe, expect, it } from 'vitest'
import { projects } from './projects'
import { filterProjects, PROJECT_THEMES, parseProjectsQuery } from './projectsQuery'

describe('parseProjectsQuery', () => {
  it('sem parâmetros fica em grade e com todos os temas', () => {
    expect(parseProjectsQuery({})).toEqual({ view: 'grade', theme: null })
  })

  it('lê a vista e o tema da URL', () => {
    expect(parseProjectsQuery({ vista: 'lista', tema: 'iot' })).toEqual({
      view: 'lista',
      theme: 'iot',
    })
    expect(parseProjectsQuery({ vista: 'grade', tema: 'open-source' })).toEqual({
      view: 'grade',
      theme: 'open-source',
    })
  })

  it('valor inválido ou repetido cai em grade e em todos', () => {
    expect(parseProjectsQuery({ vista: 'mosaico', tema: 'lab' })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ vista: ['lista', 'grade'], tema: ['iot'] })).toEqual({
      view: 'grade',
      theme: null,
    })
    expect(parseProjectsQuery({ tema: '' })).toEqual({ view: 'grade', theme: null })
  })
})

describe('temas', () => {
  it('são backend, infra, iot e open source, e todo tema tem projeto', () => {
    expect(PROJECT_THEMES).toEqual(['backend', 'infra', 'iot', 'open-source'])
    for (const theme of PROJECT_THEMES) expect(filterProjects(theme).length).toBeGreaterThan(0)
  })

  it('cada projeto tem um tema da lista', () => {
    for (const project of projects) expect(PROJECT_THEMES).toContain(project.theme)
  })

  it('filtra pelo tema e mantém a ordem e a posição original', () => {
    expect(
      filterProjects('infra').map(({ project, position }) => [project.slug, position]),
    ).toEqual([
      ['infra-como-codigo', 4],
      ['pipelines-de-entrega', 5],
    ])
    expect(filterProjects('backend').map(({ project }) => project.slug)).toEqual([
      'plataforma-de-servicos',
      'pagamentos-e-cobranca',
    ])
    expect(filterProjects('iot').map(({ project }) => project.slug)).toEqual(['rede-de-maquinas'])
    expect(filterProjects('open-source').map(({ project }) => project.slug)).toEqual([
      'projeto-pessoal',
    ])
  })

  it('sem tema, mostra os seis', () => {
    expect(filterProjects(null)).toHaveLength(6)
  })
})
