import { cpSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getAuthor } from '@/lib/content/journalAuthors'
import { SUBJECTS, subjectLabel } from '@/lib/content/journalSubjects'
import { createJournal, readingMinutes } from './posts'
import { parseFrontmatter } from './schema'

const NumberedFigure = ({ number, caption }: { number: string; caption: string }) =>
  createElement('figure', null, `${number}:${caption}`)

const fixtures = (name: string) => `src/features/journal/fixtures/${name}`

describe('carregador do Journal', () => {
  const journal = createJournal(fixtures('ok'))

  it('lista os posts publicados do idioma, do mais novo para o mais velho', () => {
    expect(journal.getPosts('pt').map((post) => post.slug)).toEqual(['primeiro', 'video'])
    expect(journal.getPosts('en').map((post) => post.title)).toEqual(['First post', 'A video'])
  })

  it('getPostSlugs devolve só os slugs publicados', () => {
    expect(journal.getPostSlugs()).toEqual(['primeiro', 'video'])
  })

  it('lê o cabeçalho de artigo com assunto, data ISO, autor, resumo e figura opcional', () => {
    const [first] = journal.getPosts('pt')
    expect(first).toMatchObject({
      slug: 'primeiro',
      locale: 'pt',
      type: 'article',
      subject: 'arquitetura',
      date: '2026-12-10',
      author: 'paulo',
      title: 'Primeiro post',
      summary: 'Resumo do primeiro.',
      cover: {
        src: '/imgs/journal/capa.svg',
        width: 1600,
        height: 800,
        alt: 'Diagrama do primeiro',
      },
    })
    expect(journal.getPosts('en')[0].cover).toBeUndefined()
  })

  it('no vídeo, lê o id do YouTube, os capítulos e os links, e aceita data sem aspas', () => {
    const video = journal.getPosts('pt')[1]
    expect(video.type).toBe('video')
    expect(video.date).toBe('2026-11-03')
    expect(video.video).toEqual({
      id: 'dQw4w9WgXcQ',
      chapters: [
        { time: '00:00', title: 'Abertura' },
        { time: '02:15', title: 'Demonstração' },
      ],
      links: [{ label: 'Repositório', url: 'https://github.com/exemplo/repo' }],
    })
  })

  it('calcula o tempo de leitura do texto, com mínimo de um minuto', () => {
    expect(readingMinutes('palavra '.repeat(10))).toBe(1)
    expect(readingMinutes('palavra '.repeat(401))).toBe(3)
    expect(journal.getPosts('pt')[0].readingMinutes).toBe(1)
  })

  it('getPost compila o MDX e devolve o corpo renderizável', async () => {
    const post = await journal.getPost('pt', 'primeiro')
    expect(post?.title).toBe('Primeiro post')
    const html = renderToString(createElement(post?.Body ?? 'div'))
    expect(html).toContain('<strong>negrito</strong>')
  })

  it('getPost extrai os títulos h2 para o índice, com ids estáveis e únicos no HTML', async () => {
    const post = await journal.getPost('pt', 'primeiro')
    expect(post?.headings).toEqual([
      { id: 'o-problema', text: 'O problema', depth: 2 },
      { id: 'por-que-a-chave-importa', text: 'Por que a chave importa', depth: 2 },
      { id: 'o-problema-1', text: 'O problema', depth: 2 },
    ])
    const html = renderToString(createElement(post?.Body ?? 'div'))
    expect(html).toContain('id="o-problema"')
    expect(html).toContain('id="por-que-a-chave-importa"')
    expect(html).toContain('id="o-problema-1"')
  })

  it('getPost numera as figuras na ordem do texto', async () => {
    const post = await journal.getPost('en', 'primeiro')
    if (!post) throw new Error('post')
    const html = renderToString(
      createElement(post.Body, { components: { Figure: NumberedFigure } }),
    )
    expect(html).toContain('<figure>1:First figure</figure>')
    expect(html).toContain('<figure>2:Second figure</figure>')
    expect(post.headings).toEqual([])
  })

  it('getPost devolve null para slug inexistente', async () => {
    expect(await journal.getPost('pt', 'nao-existe')).toBeNull()
    expect(await journal.getPost('pt', '../../fora')).toBeNull()
  })

  it('vizinhos: o mais novo e o mais velho em volta do post', () => {
    expect(journal.getNeighbors('pt', 'primeiro')).toMatchObject({
      newer: undefined,
      older: { slug: 'video' },
    })
    expect(journal.getNeighbors('pt', 'video')).toMatchObject({
      newer: { slug: 'primeiro' },
      older: undefined,
    })
  })
})

describe('validação', () => {
  it('falha quando falta o par em um idioma', () => {
    expect(() => createJournal(fixtures('sem-par')).getPosts('pt')).toThrow(
      /sozinho.*sozinho\.en\.mdx/,
    )
  })

  it('falha com o nome pagina, que é o caminho da paginação', () => {
    expect(() => createJournal(fixtures('slug-reservado')).getPosts('pt')).toThrow(
      /pagina.*reservado/,
    )
  })

  it('falha com cabeçalho inválido, nomeando o arquivo e o campo', () => {
    const journal = createJournal(fixtures('cabecalho-invalido'))
    expect(() => journal.getPosts('pt')).toThrow(/ruim\.(pt|en)\.mdx.*type/)
  })

  it('falha com data que não é ISO', () => {
    const base = { type: 'article', subject: 'infra', author: 'paulo', title: 'T', summary: 'R' }
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, date: 'ontem' })).toThrow(
      /x\.pt\.mdx.*date/,
    )
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, date: '2026-02-30x' })).toThrow(/date/)
    expect(parseFrontmatter('x.pt.mdx', { ...base, date: '2026-02-03' })).not.toHaveProperty(
      'draft',
    )
  })

  it('assunto e autor fora dos arquivos de dados não passam', () => {
    const base = { type: 'article', date: '2026-02-03', title: 'T', summary: 'R' }
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, subject: 'lab', author: 'paulo' }),
    ).toThrow(/subject/)
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, subject: 'infra', author: 'outro' }),
    ).toThrow(/author/)
  })

  it('artigo aceita links citados com título e URL https; o vídeo os tira de video.links', () => {
    const base = {
      type: 'article',
      subject: 'infra',
      author: 'paulo',
      title: 'T',
      summary: 'R',
      date: '2026-02-03',
    }
    const links = [{ label: 'RFC', url: 'https://example.com/rfc' }]
    expect(parseFrontmatter('x.pt.mdx', { ...base, links }).links).toEqual(links)
    expect(parseFrontmatter('x.pt.mdx', base).links).toEqual([])
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, links: [{ label: 'RFC', url: 'http://x.com' }] }),
    ).toThrow(/links\[0\]\.url.*https/)
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, links: 'x' })).toThrow(/links/)
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, links: [{ label: 'R', url: 'https://' }] }),
    ).toThrow(/x\.pt\.mdx.*links\[0\]\.url/)
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, links: [{ label: 'R', url: 'https ://x.com' }] }),
    ).toThrow(/links\[0\]\.url/)
    const video = { ...base, type: 'video', video: { id: 'dQw4w9WgXcQ', links } }
    expect(parseFrontmatter('x.pt.mdx', video).links).toEqual(links)
    expect(() => parseFrontmatter('x.pt.mdx', { ...video, links })).toThrow(/video\.links/)
  })

  it('vídeo sem id do YouTube não passa', () => {
    expect(() => createJournal(fixtures('video-invalido')).getPosts('pt')).toThrow(/video\.id/)
  })
})

describe('campos opcionais do cabeçalho', () => {
  const base = {
    type: 'article',
    subject: 'infra',
    author: 'paulo',
    title: 'T',
    summary: 'R',
    date: '2026-02-03',
  }

  it('sem os campos, updatedAt e canonical ficam ausentes e tags vira lista vazia', () => {
    const parsed = parseFrontmatter('x.pt.mdx', base)
    expect(parsed).not.toHaveProperty('updatedAt')
    expect(parsed).not.toHaveProperty('canonical')
    expect(parsed.tags).toEqual([])
  })

  it('lê updatedAt, tags e canonical', () => {
    const parsed = parseFrontmatter('x.pt.mdx', {
      ...base,
      updatedAt: '2026-03-01',
      tags: ['mensageria', 'sqs-fifo'],
      canonical: 'https://exemplo.com/post',
    })
    expect(parsed).toMatchObject({
      updatedAt: '2026-03-01',
      tags: ['mensageria', 'sqs-fifo'],
      canonical: 'https://exemplo.com/post',
    })
  })

  it('updatedAt precisa ser data ISO e não pode ser anterior à data do post', () => {
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, updatedAt: 'ontem' })).toThrow(
      /x\.pt\.mdx.*updatedAt.*ISO/,
    )
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, updatedAt: '2026-01-01' })).toThrow(
      /updatedAt.*anterior/,
    )
    expect(parseFrontmatter('x.pt.mdx', { ...base, updatedAt: '2026-02-03' }).updatedAt).toBe(
      '2026-02-03',
    )
  })

  it('tags precisam ser uma lista de slugs sem repetição', () => {
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, tags: 'a' })).toThrow(/tags.*lista/)
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, tags: ['Com Espaço'] })).toThrow(
      /x\.pt\.mdx.*tags\[0\]/,
    )
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, tags: [1] })).toThrow(/tags\[0\]/)
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, tags: ['fila', 'fila'] })).toThrow(
      /tags\[1\].*repetida/,
    )
  })

  it('canonical precisa ser uma URL https válida', () => {
    expect(() =>
      parseFrontmatter('x.pt.mdx', { ...base, canonical: 'http://exemplo.com' }),
    ).toThrow(/x\.pt\.mdx.*canonical.*https/)
    expect(() => parseFrontmatter('x.pt.mdx', { ...base, canonical: 12 })).toThrow(/canonical/)
  })
})

describe('cache da leitura da pasta', () => {
  const copiaDeOk = () => {
    const dir = mkdtempSync(join(tmpdir(), 'journal-'))
    cpSync(fixtures('ok'), dir, { recursive: true })
    return dir
  }

  const adicionaPostNovo = (dir: string) => {
    for (const locale of ['pt', 'en'])
      cpSync(join(dir, `primeiro.${locale}.mdx`), join(dir, `novo.${locale}.mdx`))
  }

  it('com cache, não relê a pasta depois da primeira consulta', () => {
    const dir = copiaDeOk()
    const journal = createJournal(dir, { cache: true })
    expect(journal.getPostSlugs()).toEqual(['primeiro', 'video'])
    adicionaPostNovo(dir)
    expect(journal.getPostSlugs()).toEqual(['primeiro', 'video'])
    expect(journal.getPosts('pt')).toHaveLength(2)
  })

  it('sem cache, enxerga o post que chegou depois', () => {
    const dir = copiaDeOk()
    const journal = createJournal(dir, { cache: false })
    expect(journal.getPostSlugs()).toEqual(['primeiro', 'video'])
    adicionaPostNovo(dir)
    expect(journal.getPostSlugs()).toEqual(['novo', 'primeiro', 'video'])
  })

  it('por padrão não guarda cache', () => {
    const dir = copiaDeOk()
    const journal = createJournal(dir)
    journal.getPostSlugs()
    adicionaPostNovo(dir)
    expect(journal.getPostSlugs()).toContain('novo')
  })
})

describe('autor e assuntos', () => {
  it('o autor tem nome e foto', () => {
    expect(getAuthor('paulo')).toMatchObject({ name: 'Paulo Campos' })
    expect(getAuthor('paulo').photo).toMatch(/^\/imgs\//)
  })

  it('os assuntos vêm de um arquivo de dados com rótulo nos dois idiomas', () => {
    expect(SUBJECTS.map((subject) => subject.id)).toEqual(
      expect.arrayContaining(['arquitetura', 'infra', 'backend']),
    )
    expect(subjectLabel('arquitetura', 'pt')).toBe('Arquitetura')
    expect(subjectLabel('arquitetura', 'en')).toBe('Architecture')
  })
})

describe('cabeçalho executável', () => {
  it('recusa cabeçalho ---js sem executar o código', () => {
    const scope = globalThis as { __journalJs?: string }
    delete scope.__journalJs
    expect(() => createJournal(fixtures('engine-js')).getPosts('pt')).toThrow(/só aceita YAML/)
    expect(scope.__journalJs).toBeUndefined()
  })
})

describe('texto que a imagem de compartilhamento desenha', () => {
  const base = { type: 'article', subject: 'infra', author: 'paulo', date: '2026-02-03' }

  it('aceita português, inglês, aspas tipográficas, travessão e reticências', () => {
    const text = 'Ação, “citação” — ‘resumo’… € ™ naïve ŒUVRE'
    expect(parseFrontmatter('x.pt.mdx', { ...base, title: text, summary: text }).title).toBe(text)
  })

  it.each(['title', 'summary'])(
    'recusa %s com caractere fora das fontes locais da imagem',
    (field) => {
      const data = { ...base, title: 'Título', summary: 'Resumo', [field]: 'Filas 記事' }
      expect(() => parseFrontmatter('x.pt.mdx', data)).toThrow(
        new RegExp(`x\\.pt\\.mdx.*"${field}".*fora do alfabeto latino.*記事`),
      )
    },
  )
})
