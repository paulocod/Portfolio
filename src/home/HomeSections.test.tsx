import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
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
    expect(html.match(/<h2[\s>]/g)).toHaveLength(3)
    for (const id of ['specialties-title', 'featured-title']) {
      expect(html).toMatch(new RegExp(`<section[^>]*aria-labelledby="${id}"`))
      expect(html).toContain(`id="${id}"`)
    }
  })

  it('a faixa de palavras é decorativa para leitores de tela e traz as quatro áreas', () => {
    const band =
      /<div class="home-marquee"[^>]*>([\s\S]*?)<\/div><\/div>|<div class="home-marquee"[^>]*>[\s\S]*?<\/div>/.exec(
        html,
      )?.[0] ?? ''
    expect(band).toContain('aria-hidden="true"')
    expect(visibleText(band)).toBe('Backend × Serviços × Nuvem × Dispositivos ×')
    expect(band).toContain('<span class="home-marquee__outline">Nuvem</span>')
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

  it('mostra o título, o contador e os quatro projetos de exemplo marcados com [AAAA]', () => {
    expect(html).toContain('Projetos em')
    expect(html).toContain('destaque')
    expect(visibleText(html)).toContain('Especialidades · 5')
    const rows = anchors(html).filter((item) => item.attributes.includes('class="featured__row"'))
    expect(rows.map((row) => row.text)).toEqual([
      '[AAAA] Plataforma de serviços Backend · Eventos',
      '[AAAA] Rede de máquinas IoT · Nuvem',
      '[AAAA] Pagamentos e cobrança Backend · Segurança',
      '[AAAA] Infra como código AWS · Terraform',
    ])
  })

  it('as linhas e o "Ver todos" levam à lista de projetos, no idioma da página', () => {
    const links = anchors(html)
    const rows = links.filter((item) => item.attributes.includes('class="featured__row"'))
    for (const row of rows) expect(row.href).toBe('/pt/projetos')
    const all = links.filter((item) => item.attributes.includes('featured__all'))
    expect(all).toHaveLength(2)
    for (const link of all) {
      expect(link.href).toBe('/pt/projetos')
      expect(link.text).toBe('Ver todos →')
    }
    expect(all[0].attributes).toContain('featured__all--head')
    expect(all[1].attributes).toContain('featured__all--foot')
  })

  it('o bloco de contato tem um só botão, que leva ao contato, e o e-mail como texto', () => {
    const buttons = anchors(html).filter((item) => item.attributes.includes('contact-cta__button'))
    expect(buttons).toHaveLength(1)
    expect(buttons[0].href).toBe('/pt/contato')
    expect(buttons[0].text).toBe('Escrever →')
    expect(visibleText(html)).toContain('resposta em até 2 dias úteis')
    expect(visibleText(html)).toContain('06 — Contato · 連絡')
    expect(html).toMatch(/<span lang="ja">連絡<\/span>/)
    expect(html).toMatch(/<span lang="ja">作品<\/span>/)
  })

  it('as setas dos botões e das linhas são decorativas', () => {
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)?.length).toBeGreaterThanOrEqual(4)
  })

  it('o conteúdo de exemplo está marcado com [AAAA] nas quatro linhas', () => {
    expect(html.match(/\[AAAA\]/g)).toHaveLength(4)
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
    for (const item of anchors(html)) expect(item.href).toMatch(/^\/en\//)
  })

  it('mantém cinco especialidades e quatro projetos', () => {
    expect(html.match(/<li class="specialty">/g)).toHaveLength(5)
    expect(html.match(/class="featured__row"/g)).toHaveLength(4)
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
