import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import { createJournal } from './posts'

const journal = createJournal('src/features/journal/fixtures/markdown')

const render = async (locale: 'pt' | 'en') => {
  const post = await journal.getPost(locale, 'recursos')
  if (!post) throw new Error('fixture sem post')
  return { post, html: renderToString(createElement(post.Body)) }
}

describe('markdown do post', () => {
  let pthtml = ''
  let enhtml = ''
  let headings: { id: string; text: string; depth: number }[] = []

  beforeAll(async () => {
    const [a, b] = await Promise.all([render('pt'), render('en')])
    pthtml = a.html
    enhtml = b.html
    headings = a.post.headings
  })

  it('tabela, tarefa e texto riscado do GFM viram HTML', () => {
    expect(pthtml).toContain('<table>')
    expect(pthtml).toMatch(/<input[^>]*type="checkbox"[^>]*checked/)
    expect(pthtml).toMatch(/<input[^>]*type="checkbox"/)
    expect(pthtml).toContain('<del>riscado</del>')
  })

  it('o índice traz h2 e h3 com id, texto e nível', () => {
    expect(headings).toEqual([
      { id: 'decisão-e-ação', text: 'Decisão e ação', depth: 2 },
      { id: 'um-detalhe', text: 'Um detalhe', depth: 3 },
    ])
    expect(pthtml).toContain('id="decisão-e-ação"')
    expect(pthtml).toContain('id="um-detalhe"')
  })

  it('o título é um link para ele mesmo, com o nome do próprio título', () => {
    expect(pthtml).toMatch(
      /<h2 id="decisão-e-ação"><a [^>]*href="#decisão-e-ação"[^>]*>Decisão e ação<\/a><\/h2>/,
    )
    expect(pthtml).toMatch(
      /<h3 id="um-detalhe"><a [^>]*href="#um-detalhe"[^>]*>Um detalhe<\/a><\/h3>/,
    )
  })

  it('link externo abre em outra aba, sem referenciador, e avisa no idioma do post', () => {
    const anchor = /<a [^>]*href="https:\/\/exemplo\.dev\/pagina"[^>]*>/.exec(pthtml)?.[0] ?? ''
    expect(anchor).toContain('target="_blank"')
    expect(anchor).toContain('rel="noopener noreferrer"')
    expect(pthtml).toContain(pt.Layout.NewTab)
    expect(enhtml).toContain(en.Layout.NewTab)
    expect(enhtml).not.toContain(pt.Layout.NewTab)
  })

  it('link interno fica na mesma aba e sem aviso', () => {
    expect(pthtml).toMatch(/<a href="\/pt\/sobre">outra página<\/a>/)
  })

  it('o bloco de código sai colorido, com as duas paletas', () => {
    expect(pthtml).toContain('data-language="js"')
    expect(pthtml).toContain('--shiki-light')
    expect(pthtml).toContain('--shiki-dark')
  })

  it('título que vira id reservado do layout falha o carregamento', async () => {
    const reserved = createJournal('src/features/journal/fixtures/id-reservado')
    await expect(reserved.getPost('pt', 'reservado')).rejects.toThrow(/main-content/)
  })
})
