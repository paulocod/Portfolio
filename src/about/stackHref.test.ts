import { describe, expect, it } from 'vitest'
import { STACK } from '../content/stack'
import { getStackUsage } from '../content/usage'
import { stackHref } from './stackHref'

describe('link de cada item da stack', () => {
  it('com um estudo de caso só, leva direto ao caso', () => {
    expect(stackHref('pt', 'kafka')).toBe('/pt/projetos/plataforma-de-servicos')
    expect(stackHref('en', 'terraform')).toBe('/en/projetos/infra-como-codigo')
  })

  it('com vários projetos do mesmo tema, leva à lista filtrada pelo tema', () => {
    expect(stackHref('pt', 'typescript')).toBe('/pt/projetos?tema=backend')
    expect(stackHref('pt', 'github-actions')).toBe('/pt/projetos?tema=infra')
  })

  it('projeto que não é estudo de caso leva à lista filtrada pelo tema dele', () => {
    expect(stackHref('pt', 'rust')).toBe('/pt/projetos?tema=open-source')
  })

  it('com projetos de temas diferentes, leva à lista inteira', () => {
    expect(stackHref('pt', 'aws')).toBe('/pt/projetos')
  })

  it('todo item da stack é usado por pelo menos um projeto e tem link', () => {
    for (const item of STACK) {
      expect(getStackUsage('pt', item.id).projects.length, item.id).toBeGreaterThan(0)
      expect(stackHref('pt', item.id), item.id).toMatch(/^\/pt\/projetos/)
    }
  })
})
