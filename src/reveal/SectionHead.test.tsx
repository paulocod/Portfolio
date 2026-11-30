import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import SectionHead from './SectionHead'

describe('cabeçalho de seção no HTML do servidor, sem JavaScript', () => {
  const html = renderToString(<SectionHead number="02" title="Sobre mim" />)

  it('traz o número, a linha e o título no HTML', () => {
    expect(html).toContain('class="section-head__number"')
    expect(html).toContain('class="section-head__line"')
    expect(html).toMatch(/class="section-head__number"[^>]*>02</)
    expect(visibleText(html)).toBe('02Sobre mim')
  })

  it('é um header que começa pendente, sem estilo em linha que o esconda', () => {
    expect(html).toMatch(/^<header[^>]*class="section-head"/)
    expect(html).toMatch(/^<header[^>]*data-state="pending"/)
    expect(html).not.toMatch(/style=|visibility|display:\s*none|(?<![-\w])hidden/)
  })

  it('o número e a linha são decorativos, o título não', () => {
    expect(html).toMatch(
      /class="section-head__rule"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="section-head__rule"/,
    )
    const heading = /<h2[\s\S]*<\/h2>/.exec(html)?.[0] ?? ''
    expect(heading).not.toContain('aria-hidden="true"')
    expect(visibleText(heading)).toBe('Sobre mim')
  })

  it('o título usa o reveal de linhas e a etiqueta pedida', () => {
    expect(html).toContain('class="reveal-title"')
    const custom = renderToString(<SectionHead number="03" title="Projetos" as="h1" />)
    expect(custom).toMatch(/<h1[^>]*class="reveal-title"/)
  })

  it('aceita um id para o link de âncora e uma classe para o título', () => {
    const custom = renderToString(
      <SectionHead number="04" title="Experiência" id="experiencia" titleClassName="grande" />,
    )
    expect(custom).toMatch(/<header[^>]*id="experiencia"/)
    expect(custom).toMatch(/<h2[^>]*class="[^"]*\bgrande\b/)
  })
})

describe('módulo', () => {
  const source = readFileSync('src/reveal/SectionHead.tsx', 'utf8')

  it('é de cliente, usa o hook compartilhado e a fase testada', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain("from './useInViewOnce'")
    expect(source).toContain('headPhase(')
    expect(source).not.toMatch(/gsap|framer-motion|IntersectionObserver/)
  })
})
