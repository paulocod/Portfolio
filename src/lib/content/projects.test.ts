import { describe, expect, it } from 'vitest'
import { routing } from '@/lib/i18n/routing'
import {
  getFeaturedProjects,
  getProjects,
  PROJECT_CONTENT,
  PROJECT_SECTIONS,
  PROJECT_VISUALS,
  resolveVisual,
} from './projects'
import { getStackItem } from './stack'

const [first, second] = routing.locales

const PROJECT_SLUGS = PROJECT_CONTENT.map((entry) => entry.slug)

describe('modelo de projeto', () => {
  it('tem as 8 seções do CasoFinal, na ordem', () => {
    expect(PROJECT_SECTIONS).toEqual([
      'context',
      'problem',
      'constraints',
      'architecture',
      'decisions',
      'result',
      'out-of-scope',
      'learnings',
    ])
  })

  it('monta a captura no idioma pedido, com src e tamanho preservados', () => {
    const visual = {
      kind: 'screenshot',
      src: '/captura.png',
      width: 1200,
      height: 800,
      text: {
        pt: { alt: 'Tela do painel', caption: 'Figura 2 · painel' },
        en: { alt: 'Dashboard screen', caption: 'Figure 2 · dashboard' },
      },
    } as const
    expect(resolveVisual(visual, 'en')).toEqual({
      kind: 'screenshot',
      src: '/captura.png',
      width: 1200,
      height: 800,
      alt: 'Dashboard screen',
      caption: 'Figure 2 · dashboard',
    })
    expect(resolveVisual(visual, 'pt')).toMatchObject({ alt: 'Tela do painel' })
    expect(resolveVisual({ kind: 'none' }, 'pt')).toEqual({ kind: 'none' })
  })

  it('o visual é diagrama, captura ou nenhum', () => {
    expect(PROJECT_VISUALS).toEqual(['diagram', 'screenshot', 'none'])
    for (const entry of PROJECT_CONTENT) expect(PROJECT_VISUALS).toContain(entry.visual.kind)
  })

  it.each(routing.locales)('em %s, todo projeto tem os campos preenchidos', (locale) => {
    expect(getProjects(locale).length).toBeGreaterThanOrEqual(3)
    for (const project of getProjects(locale)) {
      const where = `${locale}/${project.slug}`
      expect(project.title.trim(), where).not.toBe('')
      expect(project.summary.trim(), where).not.toBe('')
      expect(project.year.trim(), where).not.toBe('')
      expect(project.role.trim(), where).not.toBe('')
      expect(project.period.trim(), where).not.toBe('')
      expect(project.outcome.trim(), where).not.toBe('')
      expect(typeof project.featured, where).toBe('boolean')
      expect(project.tags.length, where).toBeGreaterThan(0)
      for (const tag of project.tags) expect(tag.trim(), where).not.toBe('')
      for (const line of Object.values(project.highlight)) expect(line.trim(), where).not.toBe('')
      expect(Object.keys(project.sections), where).toEqual([...PROJECT_SECTIONS])
      for (const section of PROJECT_SECTIONS) {
        expect(project.sections[section].length, `${where}#${section}`).toBeGreaterThan(0)
        for (const paragraph of project.sections[section])
          expect(paragraph.trim(), `${where}#${section}`).not.toBe('')
      }
      if (project.visual.kind !== 'none') {
        expect(project.visual.alt.trim(), where).not.toBe('')
        expect(project.visual.caption.trim(), where).not.toBe('')
      }
    }
  })

  it('PT e EN têm a mesma quantidade de tags e de parágrafos por seção', () => {
    for (const slug of PROJECT_SLUGS) {
      const a = getProjects(first).find((project) => project.slug === slug)
      const b = getProjects(second).find((project) => project.slug === slug)
      if (!a || !b) throw new Error(slug)
      expect(a.tags.length, slug).toBe(b.tags.length)
      for (const section of PROJECT_SECTIONS)
        expect(a.sections[section].length, `${slug}#${section}`).toBe(b.sections[section].length)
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
