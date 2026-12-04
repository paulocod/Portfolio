import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'
import MotionToggle from './MotionToggle'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <MotionToggle />
    </NextIntlClientProvider>,
  )

describe('botão renderizado no servidor', () => {
  it('é um botão que não envia formulário', () => {
    expect(render('pt')).toMatch(/<button[^>]*type="button"/)
  })

  it('tem rótulo acessível no idioma da página, e o estado fica em aria-pressed', () => {
    expect(render('pt')).toContain('aria-label="Parar animações"')
    expect(render('en')).toContain('aria-label="Stop animations"')
    expect(render('pt')).toContain('aria-pressed="false"')
  })

  it('o ícone é decorativo', () => {
    expect(render('pt')).toMatch(/<svg[^>]*aria-hidden="true"/)
  })

  it('no servidor não aparece como desabilitado', () => {
    expect(render('pt')).not.toContain('aria-disabled')
  })
})

describe('comportamento', () => {
  const source = readFileSync('src/lib/motion/MotionToggle.tsx', 'utf8')

  it('é de cliente e usa o estado global de movimento', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('useMotion()')
    expect(source).toContain('onClick={toggle}')
    expect(source).toContain('aria-pressed={state.reduced}')
  })

  it('o ícone é de pausa com as animações rodando e de play quando estão paradas', () => {
    expect(source).toContain("import { Play } from '@phosphor-icons/react'")
    expect(source).toContain("import { PauseIcon } from '../../components/ui/icons'")
    expect(source).toMatch(/state\.reduced \? \(?\s*<Play/)
    expect(source).toMatch(/:\s*\(?\s*<PauseIcon/)
  })

  it('com o sistema pedindo menos movimento, o botão fica pressionado e avisa o motivo', () => {
    expect(source).toContain("state.system ? t('System') : t('Label')")
    expect(source).toContain('aria-disabled={state.system || undefined}')
  })
})

describe('mensagens', () => {
  it.each([
    ['en', en],
    ['pt', pt],
  ])('%s tem o rótulo e o aviso do sistema', (_locale, messages) => {
    expect(messages.Motion.Label.length).toBeGreaterThan(0)
    expect(messages.Motion.System.length).toBeGreaterThan(messages.Motion.Label.length)
  })
})

describe('estilo', () => {
  const css = readFileSync('src/lib/motion/motion-toggle.css', 'utf8')

  it('é o IconButton dos componentes base, marcado como botão de pausa', () => {
    const html = render('pt')
    expect(html).toContain('class="ui-icon-button"')
    expect(html).toContain('data-toggle="motion"')
  })

  it('desabilitado pelo sistema, não parece clicável', () => {
    expect(css).toMatch(
      /\.ui-icon-button\[data-toggle="motion"\]\[aria-disabled="true"\]\s*\{[^}]*cursor: default/,
    )
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
