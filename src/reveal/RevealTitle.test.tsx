import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import RevealTitle from './RevealTitle'

const TEXT = 'Engenheiro de software backend e tech lead'

describe('título no HTML do servidor, sem JavaScript', () => {
  const html = renderToString(<RevealTitle text={TEXT} />)

  it('o texto inteiro está no HTML, na ordem e com espaços normais', () => {
    expect(visibleText(html)).toBe(TEXT)
  })

  it('cada palavra é uma etiqueta própria, para medir as linhas depois', () => {
    expect(html.match(/<span data-word=""/g)).toHaveLength(TEXT.split(' ').length)
  })

  it('começa pendente e não carrega estilo em linha nem atributo que o esconda', () => {
    expect(html).toContain('data-state="pending"')
    expect(html).not.toMatch(/style=|hidden|aria-hidden|visibility|display:\s*none/)
  })

  it('é um título de verdade, sem texto duplicado para leitor de tela', () => {
    expect(html).toMatch(/^<h2[ >]/)
    expect(html).not.toContain('visually-hidden')
    expect(html.split(TEXT)).toHaveLength(1)
  })

  it('aceita outra etiqueta e uma classe do chamador', () => {
    const custom = renderToString(<RevealTitle text="Projetos" as="h1" className="titulo" />)
    expect(custom).toMatch(/^<h1[^>]*class="[^"]*\btitulo\b/)
    expect(custom).toContain('class="reveal-title')
  })

  it('texto vazio não quebra', () => {
    expect(() => renderToString(<RevealTitle text="   " />)).not.toThrow()
  })
})

describe('módulo', () => {
  const source = readFileSync('src/reveal/RevealTitle.tsx', 'utf8')

  it('é de cliente e não usa biblioteca de animação', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion/)
  })

  it('mede depois que as fontes carregam, para a quebra de linha ser a final', () => {
    expect(source).toContain('document.fonts.ready')
  })

  it('usa o hook compartilhado que observa a entrada na tela', () => {
    expect(source).toContain("from './useInViewOnce'")
    expect(source).not.toContain('IntersectionObserver')
  })
})

describe('hook de entrada na tela', () => {
  const hook = readFileSync('src/reveal/useInViewOnce.ts', 'utf8')

  it('é de cliente e delega a observação ao módulo testado', () => {
    expect(hook.startsWith("'use client'")).toBe(true)
    expect(hook).toContain("from './observeOnce'")
    expect(hook).not.toContain('new IntersectionObserver')
  })
})
