import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'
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

  it('usa o ícone de círculo meio preenchido do desenho, igual nos dois temas', () => {
    const source = readFileSync(new URL('./ThemeToggle.tsx', import.meta.url), 'utf8')
    expect(source).toContain("import { ThemeIcon } from '../ui/icons'")
    expect(source).not.toContain('Moon')
    expect(source).not.toContain('Sun')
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

  it('é o IconButton dos componentes base, marcado como botão de tema', () => {
    const html = render('pt')
    expect(html).toContain('class="ui-icon-button"')
    expect(html).toContain('data-toggle="theme"')
    expect(html).toContain('title="Tema escuro"')
  })

  it('o estado do tema não pinta o botão: o ícone já mostra o tema, como no artboard', () => {
    const pressed =
      /\.ui-icon-button\[data-toggle="theme"\]\[aria-pressed="true"\]\s*\{([^}]*)\}/.exec(
        css,
      )?.[1] ?? ''
    expect(pressed).toContain('background: var(--surface)')
    expect(pressed).toContain('color: var(--text)')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})

describe('onde o botão aparece', () => {
  it('o nav do cabeçalho mostra o botão depois do seletor de idioma e antes do de pausa', () => {
    const source = readFileSync('src/layout/PrimaryNav.tsx', 'utf8')
    expect(source).toContain('<ThemeToggle />')
    expect(source.indexOf('<LanguageSwitch')).toBeGreaterThan(-1)
    expect(source.indexOf('<LanguageSwitch')).toBeLessThan(source.indexOf('<ThemeToggle />'))
    expect(source.indexOf('<ThemeToggle />')).toBeLessThan(source.indexOf('<MotionToggle />'))
  })
})
