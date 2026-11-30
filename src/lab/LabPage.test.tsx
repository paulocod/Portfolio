import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { contactLinks } from '../data/contactLinks'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import { ArticlesBlock, FrontsBlock } from './blocks'
import { articles, featuredTags, fronts } from './content'
import LabPage from './LabPage'

const wrap = (locale: 'en' | 'pt', node: React.ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

const render = (locale: 'en' | 'pt') => wrap(locale, <LabPage />)

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: spaced(content),
  }))

describe('conteúdo', () => {
  it('são cinco artigos recentes com id único (o assunto pode se repetir) e cinco frentes com id único', () => {
    expect(articles).toHaveLength(5)
    expect(new Set(articles.map((item) => item.id)).size).toBe(5)
    expect(fronts).toHaveLength(5)
    expect(new Set(fronts.map((item) => item.id)).size).toBe(5)
  })

  it('todo endereço é externo, em https, sem parâmetros de rastreio', () => {
    for (const item of [...articles, ...fronts]) {
      expect(item.href).toMatch(/^https:\/\/[^?#\s]+$/)
    }
  })
})

describe('página Escrita e Lab em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Escrita / Lab", com a barra laranja e "Lab" em contorno, e o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Escrita / Lab')
    expect(html).toContain('<span class="lab-hero__slash" aria-hidden="true">/</span>')
    expect(html).toContain('<span class="lab-hero__outline">Lab</span>')
    expect(visibleText(html)).toContain('05 — Escrita e Lab · 実験')
    expect(html).toMatch(/<span lang="ja">実験<\/span>/)
  })

  it('o artigo em destaque é um link externo com o aviso de nova aba, a data, os assuntos e a chamada', () => {
    const featured = anchors(html).find((item) => item.attributes.includes('lab-featured'))
    expect(featured?.href).toBe(articles[0].href)
    expect(featured?.attributes).toContain('target="_blank"')
    expect(featured?.attributes).toContain('rel="noopener noreferrer"')
    expect(featured?.text).toContain('Novo · [DATA] · [N] min')
    expect(featured?.text).toContain('[Título do artigo mais recente, em até duas linhas]')
    expect(featured?.text).toContain('Ler artigo →')
    expect(featured?.text).toContain('(abre em nova aba)')
    expect(featured?.text).toContain('#arquitetura #ia')
  })

  it('o destaque tem nome de região descritivo e o painel de assuntos é um bloco comum com o h2, sem landmark dentro de landmark', () => {
    expect(html).toContain(
      '<section class="lab-section lab-featured-section" aria-label="Artigo em destaque">',
    )
    expect(html).toMatch(/<div class="lab-aside"><h2 class="lab-section__label">/)
    expect(html).not.toContain('<aside')
  })

  it('o sumário do destaque é decorativo e tem as quatro seções', () => {
    expect(html).toMatch(/<ol class="lab-featured__outline" aria-hidden="true">/)
    expect(html.match(/<li>## \[[A-Za-zçãé]+ seção\]<\/li>/g)).toHaveLength(4)
  })

  it('a lista de artigos tem cinco linhas, cada uma um link externo, e o "Todos" também', () => {
    expect(html).toMatch(/<ul class="lab-articles__list" aria-label="Artigos recentes">/)
    const rows = anchors(html).filter((item) => item.attributes.includes('lab-article__link'))
    expect(rows).toHaveLength(5)
    expect(rows[0].text).toBe('[DD mmm AAAA] [Título do artigo] #arquitetura (abre em nova aba)')
    expect(rows.map((item) => item.href)).toEqual(articles.map((item) => item.href))
    const all = anchors(html).find((item) => item.attributes.includes('lab-articles__all'))
    expect(all?.href).toBe(contactLinks.medium)
    expect(all?.text).toContain('Todos →')
    expect(all?.attributes).toContain('rel="noopener noreferrer"')
  })

  it('o painel lateral lista os assuntos sem link e a nota do feed', () => {
    expect(visibleText(html)).toContain('Assuntos')
    expect(html).toMatch(/<ul class="lab-aside__subjects"/)
    expect(visibleText(html)).toContain('Texto novo chega por RSS e pelo LinkedIn.')
    const subjects = /<ul class="lab-aside__subjects"[^>]*>([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? ''
    expect(subjects).not.toContain('<a')
  })

  it('as frentes são cinco links externos e um espaço reservado sem link, com a contagem pelo tamanho da lista', () => {
    expect(visibleText(html)).toContain('Lab · experimentos e projetos abertos')
    expect(visibleText(html)).toContain('5 frentes')
    const cards = anchors(html).filter((item) => item.attributes.includes('lab-front'))
    expect(cards).toHaveLength(5)
    expect(cards[0].text).toBe(
      '01 Projetos pessoais Coisas que construí por curiosidade. [N] itens → (abre em nova aba)',
    )
    expect(html).toMatch(
      /<li class="lab-fronts__reserved"><div class="lab-front lab-front--placeholder">/,
    )
    expect(
      html.match(/<div class="lab-front lab-front--placeholder">[\s\S]*?<\/div>/)?.[0],
    ).not.toContain('<a')
  })

  it('todo link externo abre em nova aba com rel seguro, e nenhum link tem href vazio', () => {
    for (const link of anchors(html)) {
      expect(link.href).not.toBe('')
      expect(link.href).not.toBe('#')
      expect(link.href).toMatch(/^https:\/\//)
      expect(link.attributes).toContain('target="_blank"')
      expect(link.attributes).toContain('rel="noopener noreferrer"')
    }
  })

  it('não declara landmarks próprios', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav']) expect(html).not.toContain(tag)
  })
})

describe('estado vazio', () => {
  it('sem artigos mostra a mensagem e o caminho alternativo, sem lista nem "Todos"', () => {
    const html = wrap('pt', <ArticlesBlock articles={[]} />)
    expect(html).toContain('<p class="lab-empty">')
    expect(html).not.toContain('role="status"')
    expect(visibleText(html)).toContain('Ainda não há artigos publicados.')
    expect(html).not.toContain('lab-articles__list')
    expect(html).not.toContain('lab-articles__all')
    const action = anchors(html).find((item) => item.attributes.includes('lab-empty__action'))
    expect(action?.href).toBe(contactLinks.linkedin)
    expect(action?.text).toContain('Ver no LinkedIn')
    expect(action?.attributes).toContain('rel="noopener noreferrer"')
  })

  it('sem frentes mostra a mensagem e a contagem zero, sem cartões', () => {
    const html = wrap('pt', <FrontsBlock fronts={[]} />)
    expect(html).toContain('<p class="lab-empty">')
    expect(visibleText(html)).toContain('Nenhuma frente aberta por enquanto.')
    expect(visibleText(html)).toContain('0 frentes')
    expect(html).not.toMatch(/class="lab-front[ "]/)
  })

  it('com um artigo só, a lista tem uma linha e não mostra o estado vazio', () => {
    const html = wrap('pt', <ArticlesBlock articles={articles.slice(0, 1)} />)
    expect(html.match(/<li class="lab-article">/g)).toHaveLength(1)
    expect(html).not.toContain('lab-empty')
  })

  it('com uma frente só, a contagem fica no singular', () => {
    const html = wrap('pt', <FrontsBlock fronts={fronts.slice(0, 1)} />)
    expect(visibleText(html)).toContain('1 frente')
    expect(visibleText(html)).not.toContain('1 frentes')
  })
})

describe('lista de artigos com dados diferentes dos de hoje', () => {
  it('dois artigos do mesmo assunto, com ids diferentes, não geram chave repetida', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const two = [
      { id: 'a', tag: 'arquitetura' as const, href: 'https://exemplo.dev/a' },
      { id: 'b', tag: 'arquitetura' as const, href: 'https://exemplo.dev/b' },
    ]
    const html = wrap('pt', <ArticlesBlock articles={two} />)
    const keyErrors = spy.mock.calls.filter((call) => String(call[0]).includes('same key'))
    spy.mockRestore()
    expect(keyErrors).toHaveLength(0)
    const source = readFileSync('src/lab/blocks.tsx', 'utf8')
    expect(source).toContain('key={article.id}')
    expect(source).not.toContain('key={article.tag}')
    expect(html.match(/<li class="lab-article">/g)).toHaveLength(2)
  })

  it('o "Todos" leva à lista de artigos, não ao primeiro artigo', () => {
    const html = wrap(
      'pt',
      <ArticlesBlock
        articles={[{ id: 'a', tag: 'infra', href: 'https://exemplo.dev/um-artigo' }]}
      />,
    )
    const all = anchors(html).find((item) => item.attributes.includes('lab-articles__all'))
    expect(all?.href).toBe(contactLinks.medium)
    const row = anchors(html).find((item) => item.attributes.includes('lab-article__link'))
    expect(row?.href).toBe('https://exemplo.dev/um-artigo')
  })
})

describe('página em inglês', () => {
  const html = render('en')

  it('traduz', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Writing / Lab')
    const text = visibleText(html)
    expect(text).toContain('05 — Writing and Lab · 実験')
    expect(text).toContain('Read article →')
    expect(text).toContain('5 fronts')
    expect(text).toContain('Subjects')
  })

  it('as tags do destaque saem do mesmo mapa de assuntos, no idioma da página', () => {
    const featured = anchors(html).find((item) => item.attributes.includes('lab-featured'))
    expect(featured?.text).toContain('#architecture #ai')
    expect(featured?.text).not.toContain('#architecture #architecture')
    expect(featuredTags).toEqual(['arquitetura', 'ia'])
  })
})

describe('mensagens', () => {
  it('as chaves sem uso saíram: Featured.Tags e Featured.OutlineLabel', () => {
    for (const messages of [pt, en]) {
      expect(Object.keys(messages.Lab.Featured)).not.toContain('Tags')
      expect(Object.keys(messages.Lab.Featured)).not.toContain('OutlineLabel')
    }
  })

  it('pt e en têm as mesmas chaves e listas do mesmo tamanho', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.Lab)).toEqual(shape(en.Lab))
  })
})
