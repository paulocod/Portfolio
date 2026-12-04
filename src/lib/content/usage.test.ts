import { describe, expect, it } from 'vitest'
import { routing } from '@/lib/i18n/routing'
import { PROJECT_CONTENT } from './projects'
import { ROLE_CONTENT } from './roles'
import { STACK } from './stack'
import { getStackUsage } from './usage'

describe('vínculos da stack', () => {
  it('todo item da stack leva a pelo menos um projeto ou cargo', () => {
    for (const item of STACK) {
      const usage = getStackUsage('pt', item.id)
      expect(usage.projects.length + usage.roles.length, item.id).toBeGreaterThan(0)
    }
  })

  it('os vínculos são o inverso exato da stack de cada projeto e cargo', () => {
    for (const item of STACK) {
      const usage = getStackUsage('en', item.id)
      expect(
        usage.projects.map((project) => project.slug),
        item.id,
      ).toEqual(
        PROJECT_CONTENT.filter((entry) => entry.stack.includes(item.id)).map((entry) => entry.slug),
      )
      expect(
        usage.roles.map((role) => role.slug),
        item.id,
      ).toEqual(
        ROLE_CONTENT.filter((entry) => entry.stack.includes(item.id)).map((entry) => entry.slug),
      )
    }
  })

  it('devolve projetos e cargos no idioma pedido', () => {
    const pt = getStackUsage('pt', 'kafka')
    const en = getStackUsage('en', 'kafka')
    expect(pt.projects.map((project) => project.title)).toContain('Plataforma de serviços')
    expect(en.projects.map((project) => project.title)).toContain('Services platform')
    expect(pt.roles.length).toBeGreaterThan(0)
    expect(pt.roles.map((role) => role.slug)).toEqual(en.roles.map((role) => role.slug))
  })

  it.each(routing.locales)('em %s, id que não existe não tem vínculo', (locale) => {
    expect(getStackUsage(locale, 'cobol')).toEqual({ projects: [], roles: [] })
  })

  it.each(routing.locales)('em %s, item solto de cargo não gera vínculo', (locale) => {
    const custom = ROLE_CONTENT.flatMap((entry) =>
      entry.stack.flatMap((item) => (typeof item === 'string' ? [] : [item.custom])),
    )
    expect(custom).toContain('Kotlin')
    for (const name of custom)
      for (const id of [name, name.toLowerCase()])
        expect(getStackUsage(locale, id), id).toEqual({ projects: [], roles: [] })
  })
})
