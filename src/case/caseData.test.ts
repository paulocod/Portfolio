import { describe, expect, it } from 'vitest'
import { projects } from '../projects/projects'
import { adjacentCases, CASE_SLUGS, isCaseSlug } from './caseData'

describe('estudos de caso', () => {
  it('são os projetos do tipo caso, na ordem da lista, sem o open source', () => {
    expect(CASE_SLUGS).toEqual(projects.filter((item) => item.kind === 'case').map((i) => i.slug))
    expect(CASE_SLUGS).toHaveLength(5)
    expect(CASE_SLUGS).not.toContain('projeto-pessoal')
  })

  it('reconhece só os slugs de caso', () => {
    expect(isCaseSlug('rede-de-maquinas')).toBe(true)
    expect(isCaseSlug('projeto-pessoal')).toBe(false)
    expect(isCaseSlug('nao-existe')).toBe(false)
  })

  it('o anterior e o próximo dão a volta na lista', () => {
    expect(adjacentCases('rede-de-maquinas')).toEqual({
      previous: 'plataforma-de-servicos',
      next: 'pagamentos-e-cobranca',
    })
    expect(adjacentCases('plataforma-de-servicos').previous).toBe('pipelines-de-entrega')
    expect(adjacentCases('pipelines-de-entrega').next).toBe('plataforma-de-servicos')
  })

  it('a posição começa em 1', () => {
    expect(CASE_SLUGS.indexOf('plataforma-de-servicos') + 1).toBe(1)
  })
})
