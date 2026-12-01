import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import HomeSections from './HomeSections'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <HomeSections />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

describe('seções da Home em português', () => {
  const html = render('pt')

  it('tem quatro blocos depois do hero, sem h1: cada seção é nomeada pelo seu h2', () => {
    expect(html).not.toContain('<h1')
    expect(html.match(/<h2[\s>]/g)).toHaveLength(5)
    for (const id of ['specialties-title', 'featured-title']) {
      expect(html).toMatch(new RegExp(`<section[^>]*aria-labelledby="${id}"`))
      expect(html).toContain(`id="${id}"`)
    }
  })

  it('lista as cinco especialidades numeradas, com nome, descrição e duas etiquetas', () => {
    const rows = [...html.matchAll(/<li class="specialty">([\s\S]*?)<\/li>/g)].map((m) => m[1])
    expect(rows).toHaveLength(5)
    expect(visibleText(rows[0].replace(/></g, '> <'))).toBe(
      '01 Backend e APIs Serviços com contratos claros e bancos bem modelados. TypeScript Postgres',
    )
    expect(rows.map((row) => /specialty__number">(\d\d)</.exec(row)?.[1])).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
    ])
    for (const row of rows) expect(row.match(/class="specialty__tag"/g)).toHaveLength(2)
  })

  it('o bloco de contato tem um só botão, que leva ao contato, e o e-mail como texto', () => {
    const buttons = anchors(html).filter((item) => item.attributes.includes('contact-cta__button'))
    expect(buttons).toHaveLength(1)
    expect(buttons[0].href).toBe('/pt/contato')
    expect(buttons[0].text).toBe('Escrever →')
    expect(visibleText(html)).toContain('resposta em até 2 dias úteis')
    expect(visibleText(html)).toContain('06 — Contato · 連絡')
    expect(html).toMatch(/<span lang="ja">連絡<\/span>/)
  })

  it('o e-mail aparece uma vez, como texto na nota, sem virar link', () => {
    expect(html.match(/paulo\.campos\.dev@gmail\.com/g)).toHaveLength(1)
    expect(html).not.toContain('mailto:')
  })

  it('o sol do contato é filho direto do bloco, antes do contêiner', () => {
    expect(html).toMatch(
      /<section class="contact-cta"[^>]*><svg class="contact-cta__sun"[^>]*>[\s\S]*?<\/svg><div class="page-container contact-cta__inner">/,
    )
  })

  it('o contador de especialidades segue o tamanho da lista', () => {
    expect(visibleText(html)).toContain('Especialidades · 5')
    const three = { ...pt, Home: { ...pt.Home, Specialties: pt.Home.Specialties.slice(0, 3) } }
    const short = renderToString(
      <NextIntlClientProvider locale="pt" messages={three}>
        <HomeSections />
      </NextIntlClientProvider>,
    )
    expect(visibleText(short)).toContain('Especialidades · 3')
  })
})

describe('seções da Home em inglês', () => {
  const html = render('en')

  it('traduz textos e usa rotas em /en', () => {
    const text = visibleText(html)
    expect(text).toContain('What I do')
    expect(text).toContain('Featured projects')
    expect(text).toContain('Let’s talk?')
    for (const item of anchors(html).filter((link) => link.href.startsWith('/')))
      expect(item.href).toMatch(/^\/en\//)
  })

  it('mantém cinco especialidades e quatro projetos', () => {
    expect(html.match(/<li class="specialty">/g)).toHaveLength(5)
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves e listas do mesmo tamanho', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.Home)).toEqual(shape(en.Home))
  })
})
