import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'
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

  it('o botão é o IconButton dos componentes base, dentro do suporte fixo', () => {
    const html = render('pt')
    expect(html).toMatch(/^<div class="scroll-top"[^>]*><button[^>]*class="ui-icon-button"/)
    expect(readFileSync('src/layout/ScrollToTop.tsx', 'utf8')).toContain(
      "import IconButton from '../ui/IconButton'",
    )
  })

  it('a seta é um desenho decorativo, sem texto', () => {
    const html = render('pt')
    expect(html).toMatch(/<span class="ui-icon-button__icon" aria-hidden="true"><svg\b/)
    expect(html).not.toContain('↑')
  })

  it('o módulo é de cliente e não usa classes de paleta nem biblioteca de ícones', () => {
    const source = readFileSync('src/layout/ScrollToTop.tsx', 'utf8')
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toContain('phosphor')
    expect(source).not.toMatch(/\b(?:bg|text|ring)-(?:orange|white|zinc)/)
  })

  it('a rolagem suave respeita o estado global de movimento, não só o sistema', () => {
    const source = readFileSync('src/layout/ScrollToTop.tsx', 'utf8')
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
