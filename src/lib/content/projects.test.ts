import { describe, expect, it } from 'vitest'
import { routing } from '@/lib/i18n/routing'
import { getFeaturedProjects, getProjects, PROJECT_CONTENT } from './projects'
import { getStackItem } from './stack'

const [first, second] = routing.locales

const PROJECT_SLUGS = PROJECT_CONTENT.map((entry) => entry.slug)

describe('modelo de projeto', () => {
  it('o projeto tem só os campos do cartão', () => {
    const allowed = [
      'featured',
      'image',
      'repository',
      'slug',
      'stack',
      'summary',
      'tags',
      'theme',
      'title',
      'url',
      'year',
    ]
    for (const locale of routing.locales)
      for (const project of getProjects(locale))
        for (const key of Object.keys(project))
          expect(allowed, `${project.slug}.${key}`).toContain(key)
  })

  it.each(routing.locales)('em %s, todo projeto tem os campos preenchidos', (locale) => {
    expect(getProjects(locale).length).toBeGreaterThanOrEqual(3)
    for (const project of getProjects(locale)) {
      const where = `${locale}/${project.slug}`
      expect(project.title.trim(), where).not.toBe('')
      expect(project.summary.trim(), where).not.toBe('')
      expect(project.year.trim(), where).not.toBe('')
      expect(typeof project.featured, where).toBe('boolean')
      expect(project.tags.length, where).toBeGreaterThan(0)
      for (const tag of project.tags) expect(tag.trim(), where).not.toBe('')
    }
  })

  it('PT e EN têm a mesma quantidade de tags', () => {
    const en = getProjects(second)
    for (const project of getProjects(first)) {
      const other = en.find((item) => item.slug === project.slug)
      expect(other?.tags.length, project.slug).toBe(project.tags.length)
    }
  })

  it('slugs únicos, em minúsculas e com hífen', () => {
    const slugs = PROJECT_SLUGS
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('todo item de stack de um projeto existe', () => {
    for (const entry of PROJECT_CONTENT) {
      expect(entry.stack.length, entry.slug).toBeGreaterThan(0)
      for (const id of entry.stack) expect(getStackItem(id), `${entry.slug} → ${id}`).toBeDefined()
    }
    const project = getProjects(first)[0]
    expect(project?.stack[0]).toMatchObject({ id: expect.any(String), name: expect.any(String) })
  })
})

describe('leitura de projetos', () => {
  it('lista na ordem dos dados, já no idioma pedido', () => {
    const pt = getProjects('pt')
    const en = getProjects('en')
    expect(pt.map((item) => item.slug)).toEqual(PROJECT_CONTENT.map((item) => item.slug))
    expect(pt[0].title).toBe('Plataforma de serviços')
    expect(en[0].title).toBe('Services platform')
  })

  it('destaques: o grande primeiro e mais dois, na ordem da lista', () => {
    for (const locale of routing.locales) {
      const featured = getFeaturedProjects(locale)
      expect(featured.map((item) => item.slug)).toEqual([
        'plataforma-de-servicos',
        'rede-de-maquinas',
        'pagamentos-e-cobranca',
      ])
      for (const item of featured) expect(item.featured).toBe(true)
    }
    expect(getProjects('pt').filter((item) => item.featured)).toHaveLength(3)
  })
})
