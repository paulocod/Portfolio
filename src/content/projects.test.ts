import { describe, expect, it } from 'vitest'
import { FEATURED_SLUGS } from '../home/featured'
import { routing } from '../i18n/routing'
import { en, pt } from '../messages'
import { projects as currentProjects } from '../projects/projects'
import {
  getAdjacentProjects,
  getCaseSlugs,
  getFeaturedProjects,
  getProject,
  getProjectSlugs,
  getProjects,
  isCaseSlug,
  PROJECT_CONTENT,
  PROJECT_SECTIONS,
  PROJECT_VISUALS,
  resolveVisual,
} from './projects'
import { isStackId } from './stack'

const [first, second] = routing.locales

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
    for (const slug of getProjectSlugs()) {
      const a = getProject(first, slug)
      const b = getProject(second, slug)
      if (!a || !b) throw new Error(slug)
      expect(a.tags.length, slug).toBe(b.tags.length)
      for (const section of PROJECT_SECTIONS)
        expect(a.sections[section].length, `${slug}#${section}`).toBe(b.sections[section].length)
    }
  })

  it('slugs únicos, em minúsculas e com hífen', () => {
    const slugs = getProjectSlugs()
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('todo item de stack de um projeto existe', () => {
    for (const entry of PROJECT_CONTENT) {
      expect(entry.stack.length, entry.slug).toBeGreaterThan(0)
      for (const id of entry.stack) expect(isStackId(id), `${entry.slug} → ${id}`).toBe(true)
    }
    const project = getProject(first, getProjectSlugs()[0])
    expect(project?.stack[0]).toMatchObject({ id: expect.any(String), name: expect.any(String) })
  })

  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)(
    'em %s, título e resumo batem com Projects.json até a migração',
    (locale, messages) => {
      const items = messages.Projects.Items as Record<string, { title: string; text: string }>
      for (const project of getProjects(locale))
        expect({ title: project.title, summary: project.summary }, project.slug).toEqual({
          title: items[project.slug]?.title,
          summary: items[project.slug]?.text,
        })
    },
  )

  it('os dados de exemplo seguem os projetos que as páginas já usam', () => {
    expect(PROJECT_CONTENT.map(({ slug, kind, theme }) => ({ slug, kind, theme }))).toEqual(
      currentProjects.map(({ slug, kind, theme }) => ({ slug, kind, theme })),
    )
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

  it('acha por slug e devolve undefined para slug que não existe', () => {
    expect(getProject('pt', 'rede-de-maquinas')?.title).toBe('Rede de máquinas conectadas')
    expect(getProject('en', 'rede-de-maquinas')?.title).toBe('Connected machine network')
    expect(getProject('pt', 'nao-existe')).toBeUndefined()
  })

  it('destaques: o grande primeiro e mais dois, os mesmos da Home atual', () => {
    for (const locale of routing.locales) {
      const featured = getFeaturedProjects(locale)
      expect(featured.map((item) => item.slug)).toEqual([...FEATURED_SLUGS])
      for (const item of featured) expect(item.featured).toBe(true)
    }
    expect(getProjects('pt').filter((item) => item.featured)).toHaveLength(3)
  })

  it('anterior e próximo ciclam só pelos casos, na ordem da lista, e dão a volta nas pontas', () => {
    const cases = PROJECT_CONTENT.filter((entry) => entry.kind === 'case').map(
      (entry) => entry.slug,
    )
    expect(cases.length).toBeGreaterThanOrEqual(3)
    const last = cases.length - 1
    const middle = getAdjacentProjects('pt', cases[1])
    expect(middle?.previous.slug).toBe(cases[0])
    expect(middle?.next.slug).toBe(cases[2])
    expect(getAdjacentProjects('pt', cases[0])?.previous.slug).toBe(cases[last])
    expect(getAdjacentProjects('en', cases[last])?.next.slug).toBe(cases[0])
    expect(getAdjacentProjects('en', cases[0])?.next.title).toBe(getProject('en', cases[1])?.title)
    expect(getAdjacentProjects('pt', 'nao-existe')).toBeUndefined()
  })

  it('os slugs de caso são os projetos do tipo caso, na ordem da lista, sem o open source', () => {
    expect(getCaseSlugs()).toEqual(
      PROJECT_CONTENT.filter((entry) => entry.kind === 'case').map((entry) => entry.slug),
    )
    expect(getCaseSlugs()).toHaveLength(5)
    expect(getCaseSlugs()).not.toContain('projeto-pessoal')
  })

  it('reconhece só os slugs de caso', () => {
    expect(isCaseSlug('rede-de-maquinas')).toBe(true)
    expect(isCaseSlug('projeto-pessoal')).toBe(false)
    expect(isCaseSlug('nao-existe')).toBe(false)
  })

  it('anterior e próximo nunca levam a projeto aberto', () => {
    for (const slug of getCaseSlugs())
      for (const locale of routing.locales) {
        const adjacent = getAdjacentProjects(locale, slug)
        expect(adjacent?.previous.kind, slug).toBe('case')
        expect(adjacent?.next.kind, slug).toBe('case')
      }
  })
})
