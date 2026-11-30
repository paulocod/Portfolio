import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import Hero from './Hero'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <Hero />
    </NextIntlClientProvider>,
  )

describe('hero no HTML do servidor', () => {
  const html = render('pt')

  it('tem um h1 só, com o nome inteiro', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const heading = /<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? ''
    expect(visibleText(heading)).toBe('Paulo Campos')
  })

  it('usa o container e a grade de 12 colunas do layout', () => {
    expect(html).toMatch(/<section[^>]*class="hero page-container grid-12"/)
  })

  it('a seção é nomeada pelo h1', () => {
    expect(html).toMatch(/<section[^>]*aria-labelledby="hero-title"/)
    expect(html).toContain('id="hero-title"')
  })

  it('a linha de apoio vem traduzida em cada idioma', () => {
    expect(visibleText(/<p class="hero__lead"[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Engenheiro de software backend e tech lead.',
    )
    expect(visibleText(/<p class="hero__lead"[\s\S]*?<\/p>/.exec(render('en'))?.[0] ?? '')).toBe(
      'Backend software engineer and tech lead.',
    )
  })

  it('a cena vem com SVG de fallback nomeado no idioma da página', () => {
    expect(html).toContain('class="iso-stage"')
    expect(html).toMatch(/<svg[^>]*role="img"[^>]*aria-label="Cena isométrica/)
    expect(render('en')).toMatch(/<svg[^>]*role="img"[^>]*aria-label="Isometric scene/)
  })

  it('não monta o canvas no servidor', () => {
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('iso-stage__canvas')
  })

  it('o texto vem antes da cena na ordem do documento', () => {
    expect(html.indexOf('hero__text')).toBeLessThan(html.indexOf('hero__scene'))
  })
})

describe('módulo', () => {
  const source = readFileSync('src/home/Hero.tsx', 'utf8')

  it('é de servidor: sem diretiva de cliente e carrega o próprio CSS', () => {
    expect(source).not.toContain("'use client'")
    expect(source).toContain("import './hero.css'")
  })
})
