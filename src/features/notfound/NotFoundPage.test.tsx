import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { en, pt } from '../../messages'
import NotFoundPage from './NotFoundPage'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage glitchClassName="fonte-teste" />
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
    expect(html).toMatch(/<section class="notfound fonte-teste" aria-labelledby="notfound-title">/)
    expect(html).toContain('id="notfound-title"')
  })

  it('o 404 gigante é decorativo, texto plano, porque a etiqueta já diz o erro', () => {
    expect(html).toMatch(/<p class="notfound__numeral" aria-hidden="true">404<\/p>/)
  })

  it('a etiqueta diz o erro e, no desktop, repete em inglês marcando o idioma', () => {
    expect(visibleText(html)).toContain('Erro 404 · página não encontrada / page not found')
    expect(html).toMatch(
      /<span class="notfound__eyebrow-alt"> \/ <span lang="en">page not found<\/span><\/span>/,
    )
  })

  it('traz o apoio, o botão principal para os projetos e, depois, o link sublinhado para a Home', () => {
    expect(visibleText(html)).toContain(
      'O endereço não existe ou mudou de lugar. Volte para o começo ou veja os projetos.',
    )
    const actions = anchors(html)
    expect(actions.map((item) => item.href)).toEqual(['/pt/projetos', '/pt'])
    expect(actions.map((item) => item.text)).toEqual(['Ver projetos →', 'ou voltar à Home'])
    expect(actions[0].attributes).toMatch(/class="ui-button ui-button--primary"/)
    expect(actions[1].attributes).toMatch(/class="notfound__home"/)
    expect(html).toMatch(/<a [^>]*class="notfound__home"[^>]*><span class="notfound__home-text">/)
  })

  it('o círculo e o wireframe ficam juntos na órbita decorativa', () => {
    expect(html).toMatch(/<div class="notfound__dots" aria-hidden="true">/)
    expect(html).toMatch(
      /<div class="notfound__orbit" aria-hidden="true"><svg[^>]*class="notfound__sun"[\s\S]*?<\/svg><div class="notfound__wireframe"><svg[^>]*class="wireframe"/,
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

  it('traduz a mensagem, a etiqueta e as ações, com rotas em /en', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe(
      'That page fell off the map.',
    )
    expect(visibleText(html)).toContain('Error 404 · page not found / página não encontrada')
    expect(html).toMatch(/<span lang="pt">página não encontrada<\/span>/)
    const actions = anchors(html)
    expect(actions.map((item) => item.href)).toEqual(['/en/projetos', '/en'])
    expect(actions.map((item) => item.text)).toEqual(['See projects →', 'or back to Home'])
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(Object.keys(pt.NotFound).sort()).toEqual(Object.keys(en.NotFound).sort())
  })

  it('o separador da etiqueta vem das mensagens, nos dois idiomas', () => {
    expect(pt.NotFound.EyebrowSeparator).toBe(' / ')
    expect(en.NotFound.EyebrowSeparator).toBe(' / ')
    expect(readFileSync('src/features/notfound/NotFoundPage.tsx', 'utf8')).not.toContain("' / '")
  })

  it('as chaves antigas do 404 saíram', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.NotFound)
      expect(keys).not.toContain('Title')
      expect(keys).not.toContain('Button')
    }
  })
})
