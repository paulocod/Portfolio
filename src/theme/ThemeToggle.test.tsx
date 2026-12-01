import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import ThemeToggle from './ThemeToggle'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ThemeToggle />
    </NextIntlClientProvider>,
  )

describe('ThemeToggle renderizado no servidor', () => {
  it('é um botão que não envia formulário', () => {
    expect(render('en')).toMatch(/<button[^>]*type="button"/)
  })

  it('tem rótulo acessível constante, no idioma da página', () => {
    expect(render('en')).toContain('aria-label="Dark theme"')
    expect(render('pt')).toContain('aria-label="Tema escuro"')
  })

  it('informa o estado em aria-pressed, e o padrão do servidor é o escuro', () => {
    expect(render('en')).toContain('aria-pressed="true"')
  })

  it('o ícone é decorativo', () => {
    expect(render('en')).toMatch(/<svg[^>]*aria-hidden="true"/)
  })
})

describe('mensagens do botão', () => {
  it.each([
    ['en', en],
    ['pt', pt],
  ])('%s tem o rótulo do tema', (_locale, messages) => {
    expect(messages.Theme.Label.length).toBeGreaterThan(0)
  })
})

describe('estilo do botão', () => {
  const css = readFileSync('src/theme/theme-toggle.css', 'utf8')

  it('tem 32 por 28 px com ponteiro fino, como o design, e 44 px em tela de toque', () => {
    const base = /\.theme-toggle\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(base).toMatch(/min-width:\s*32px/)
    expect(base).toMatch(/min-height:\s*28px/)
    const coarse =
      /@media \(pointer: coarse\)\s*\{[\s\S]*?\.theme-toggle\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(coarse).toMatch(/min-width:\s*44px/)
    expect(coarse).toMatch(/min-height:\s*44px/)
  })

  it('é quadrado, com borda de 2 px na cor da borda do tema, como o design', () => {
    const base = /\.theme-toggle\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(base).not.toContain('border-radius')
    expect(base).toContain('color: var(--text)')
  })

  it('o ícone tem 16 px', () => {
    expect(css).toMatch(/\.theme-toggle svg\s*\{[^}]*width:\s*16px[^}]*height:\s*16px/)
  })

  it('tem foco visível, com a cor de foco do token', () => {
    expect(css).toContain(':focus-visible')
    expect(css).toContain('var(--focus)')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})

describe('onde o botão aparece', () => {
  it('o cabeçalho mostra o botão ao lado do seletor de idioma', () => {
    const source = readFileSync('src/layout/SiteHeaderView.tsx', 'utf8')
    expect(source).toContain('<ThemeToggle />')
    expect(source.indexOf('<LanguageSwitch')).toBeGreaterThan(-1)
    expect(source.indexOf('<LanguageSwitch')).toBeLessThan(source.indexOf('<ThemeToggle />'))
  })
})
