import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
import ScrollToTop from './ScrollToTop'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ScrollToTop />
    </NextIntlClientProvider>,
  )

describe('botão de voltar ao topo', () => {
  it('é um botão, com o nome no idioma da página', () => {
    expect(render('pt')).toMatch(/<button[^>]*type="button"[^>]*aria-label="Voltar ao topo"/)
    expect(render('en')).toMatch(/<button[^>]*type="button"[^>]*aria-label="Back to top"/)
  })

  it('começa escondido no servidor, fora da ordem de foco', () => {
    const html = render('pt')
    expect(html).toMatch(/^<div class="scroll-top" data-visible="false">/)
    expect(html).toMatch(/<button[^>]*tabindex="-1"/)
  })

  it('é o botão do artboard Fab, com a seta em texto decorativa', () => {
    const html = render('pt')
    expect(html).toMatch(/^<div class="scroll-top"[^>]*><button[^>]*class="scroll-top__button"/)
    expect(html).toMatch(/<span aria-hidden="true">↑<\/span>/)
    expect(html).toMatch(/<button[^>]*title="Voltar ao topo"/)
  })

  it('o módulo é de cliente e não usa classes de paleta nem biblioteca de ícones', () => {
    const source = readFileSync('src/components/layout/ScrollToTop.tsx', 'utf8')
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toContain('phosphor')
    expect(source).not.toMatch(/\b(?:bg|text|ring)-(?:orange|white|zinc)/)
  })

  it('a rolagem suave respeita o estado global de movimento, não só o sistema', () => {
    const source = readFileSync('src/components/layout/ScrollToTop.tsx', 'utf8')
    expect(source).toContain('useReducedMotion()')
    expect(source).toContain('scrollBehavior(reducedMotion)')
    expect(source).not.toContain('matchMedia')
  })

  it('os componentes antigos foram removidos', () => {
    for (const path of [
      'src/components/ScrollToTopButton.tsx',
      'src/components/ScrollToTopClient.tsx',
    ]) {
      expect(() => readFileSync(path)).toThrow()
    }
  })
})
