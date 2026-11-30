import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import NotFoundPage from './NotFoundPage'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage numeralClassName="fonte-teste" />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

describe('página 404 em português', () => {
  const html = render('pt')

  it('tem um h1 só, com a mensagem, e a seção é nomeada por ele', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Essa página saiu do mapa.')
    expect(html).toMatch(/<section class="notfound" aria-labelledby="notfound-title">/)
    expect(html).toContain('id="notfound-title"')
  })

  it('o 404 gigante usa a fonte recebida e é decorativo, porque a etiqueta já diz o erro', () => {
    expect(html).toMatch(/<p class="notfound__numeral fonte-teste" aria-hidden="true">404<\/p>/)
  })

  it('a etiqueta diz o erro nos dois idiomas e marca o trecho em inglês', () => {
    expect(visibleText(html)).toContain('Erro 404 · página não encontrada / page not found')
    expect(html).toMatch(/<span lang="en">page not found<\/span>/)
  })

  it('traz o apoio e dois botões: voltar à Home e ver os projetos, no idioma da página', () => {
    expect(visibleText(html)).toContain(
      'O endereço não existe ou mudou de lugar. Volte para o começo ou veja os projetos.',
    )
    const buttons = anchors(html)
    expect(buttons.map((item) => item.href)).toEqual(['/pt', '/pt/projetos'])
    expect(buttons.map((item) => item.text)).toEqual(['Voltar à Home →', 'Ver projetos'])
    expect(buttons[0].attributes).toContain('notfound__button--primary')
    expect(buttons[1].attributes).toContain('notfound__button--secondary')
  })

  it('o sol, os pontos e o wireframe são decorativos', () => {
    expect(html).toMatch(/<div class="notfound__dots" aria-hidden="true">/)
    expect(html).toMatch(/<svg[^>]*class="notfound__sun"[^>]*aria-hidden="true"/)
    expect(html).toMatch(
      /<div class="notfound__wireframe" aria-hidden="true"><svg[^>]*class="wireframe"/,
    )
  })

  it('não declara landmarks próprios nem alerta', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav', 'role="alert"']) {
      expect(html).not.toContain(tag)
    }
  })
})

describe('página 404 em inglês', () => {
  const html = render('en')

  it('traduz a mensagem, a etiqueta e os botões, com rotas em /en', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe(
      'That page fell off the map.',
    )
    expect(visibleText(html)).toContain('Error 404 · page not found / página não encontrada')
    expect(html).toMatch(/<span lang="pt">página não encontrada<\/span>/)
    const buttons = anchors(html)
    expect(buttons.map((item) => item.href)).toEqual(['/en', '/en/projetos'])
    expect(buttons.map((item) => item.text)).toEqual(['Back to Home →', 'See projects'])
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(Object.keys(pt.NotFound).sort()).toEqual(Object.keys(en.NotFound).sort())
  })

  it('as chaves antigas do 404 saíram', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.NotFound)
      expect(keys).not.toContain('Title')
      expect(keys).not.toContain('Button')
    }
  })
})
