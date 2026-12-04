import { describe, expect, it } from 'vitest'
import { getCaseSlugs, getProject } from '@/lib/content/projects'
import { en, pt } from '@/messages'
import { localizedMetadata } from './localizedMetadata'
import { pageTitle, TITLE_KEYS } from './titles'

const LOCALES = ['pt', 'en'] as const

describe('títulos por página', () => {
  it.each(LOCALES)(
    'em %s, cada página tem um título próprio, com o nome no fim ou no começo',
    (locale) => {
      const titles = TITLE_KEYS.map((key) =>
        pageTitle(
          locale,
          key === 'case'
            ? { key, slug: getCaseSlugs()[0] }
            : key === 'post'
              ? { key, title: 'Filas' }
              : { key },
        ),
      )
      expect(new Set(titles).size).toBe(titles.length)
      for (const title of titles) expect(title).toContain('Paulo Campos')
    },
  )

  it('em português, nomeia cada página', () => {
    expect(pageTitle('pt', { key: 'home' })).toBe('Paulo Campos · Engenheiro de software backend')
    expect(pageTitle('pt', { key: 'about' })).toBe('Sobre · Paulo Campos')
    expect(pageTitle('pt', { key: 'projects' })).toBe('Projetos · Paulo Campos')
    expect(pageTitle('pt', { key: 'experience' })).toBe('Experiência · Paulo Campos')
    expect(pageTitle('pt', { key: 'journal' })).toBe('Conteúdo · Paulo Campos')
    expect(pageTitle('pt', { key: 'post', title: 'Filas' })).toBe('Filas · Conteúdo · Paulo Campos')
    expect(pageTitle('pt', { key: 'contact' })).toBe('Contato · Paulo Campos')
    expect(pageTitle('pt', { key: 'notFound' })).toBe('Página não encontrada · Paulo Campos')
  })

  it('em inglês, os mesmos títulos traduzidos', () => {
    expect(pageTitle('en', { key: 'home' })).toBe('Paulo Campos · Backend software engineer')
    expect(pageTitle('en', { key: 'about' })).toBe('About · Paulo Campos')
    expect(pageTitle('en', { key: 'projects' })).toBe('Projects · Paulo Campos')
    expect(pageTitle('en', { key: 'experience' })).toBe('Experience · Paulo Campos')
    expect(pageTitle('en', { key: 'journal' })).toBe('Journal · Paulo Campos')
    expect(pageTitle('en', { key: 'post', title: 'Queues' })).toBe(
      'Queues · Journal · Paulo Campos',
    )
    expect(pageTitle('en', { key: 'contact' })).toBe('Contact · Paulo Campos')
    expect(pageTitle('en', { key: 'notFound' })).toBe('Page not found · Paulo Campos')
  })

  it('o estudo de caso leva o nome do projeto e cada caso tem o seu', () => {
    expect(pageTitle('pt', { key: 'case', slug: 'rede-de-maquinas' })).toBe(
      'Rede de máquinas conectadas · Projetos · Paulo Campos',
    )
    expect(pageTitle('en', { key: 'case', slug: 'rede-de-maquinas' })).toMatch(
      /^.+ · Projects · Paulo Campos$/,
    )
    const titles = getCaseSlugs().map((slug) => pageTitle('pt', { key: 'case', slug }))
    expect(new Set(titles).size).toBe(getCaseSlugs().length)
  })

  it('o mesmo conjunto de chaves nos dois idiomas', () => {
    expect(Object.keys(pt.Titles).sort()).toEqual(Object.keys(en.Titles).sort())
    expect(Object.keys(pt.Titles).sort()).toEqual([...TITLE_KEYS].sort())
  })
})

describe('localizedMetadata com título', () => {
  const params = (locale: string) => Promise.resolve({ locale })

  it('devolve o título do idioma da página junto do canonical', async () => {
    const metadata = await localizedMetadata(params('pt'), '/sobre', { key: 'about' })
    expect(metadata.title).toBe('Sobre · Paulo Campos')
    expect(metadata.alternates?.canonical).toMatch(/\/pt\/sobre$/)
    const english = await localizedMetadata(params('en'), '/sobre', { key: 'about' })
    expect(english.title).toBe('About · Paulo Campos')
  })

  it('o caso usa o slug', async () => {
    const metadata = await localizedMetadata(params('pt'), '/projetos/rede-de-maquinas', {
      key: 'case',
      slug: 'rede-de-maquinas',
    })
    expect(metadata.title).toBe('Rede de máquinas conectadas · Projetos · Paulo Campos')
  })

  it('o caso em inglês leva o nome do projeto em inglês', () => {
    const translated = getCaseSlugs().filter(
      (slug) => getProject('en', slug)?.title !== getProject('pt', slug)?.title,
    )
    expect(translated.length).toBeGreaterThan(0)
    for (const slug of translated)
      expect(pageTitle('en', { key: 'case', slug })).toBe(
        `${getProject('en', slug)?.title} · Projects · Paulo Campos`,
      )
  })
})

describe('descrição por página', () => {
  const params = (locale: string) => Promise.resolve({ locale })

  it.each(['pt', 'en'] as const)(
    'em %s, cada página usa a descrição da sua chave',
    async (locale) => {
      const messages = locale === 'pt' ? pt : en
      for (const key of [
        'home',
        'about',
        'projects',
        'experience',
        'journal',
        'contact',
      ] as const) {
        const metadata = await localizedMetadata(params(locale), '', { key })
        expect(metadata.description).toBe(messages.Seo.Descriptions[key])
      }
    },
  )

  it.each(['pt', 'en'] as const)('em %s, o post usa a descrição do Journal', async (locale) => {
    const metadata = await localizedMetadata(params(locale), '', { key: 'post', title: 'Filas' })
    expect(metadata.description).toBe((locale === 'pt' ? pt : en).Seo.Descriptions.journal)
  })

  it('o caso usa o resumo do projeto e, sem projeto, a descrição de projetos', async () => {
    const slug = getCaseSlugs()[0]
    const known = await localizedMetadata(params('en'), '', { key: 'case', slug })
    expect(known.description).toBe(getProject('en', slug)?.summary)
    const unknown = await localizedMetadata(params('en'), '', { key: 'case', slug: 'nao-existe' })
    expect(unknown.description).toBe(en.Seo.Descriptions.projects)
  })

  it('a descrição passada pela página vence a da chave', async () => {
    const metadata = await localizedMetadata(
      params('pt'),
      '',
      { key: 'home' },
      { description: 'X' },
    )
    expect(metadata.description).toBe('X')
  })
})
