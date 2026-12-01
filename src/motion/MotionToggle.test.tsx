import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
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
  const source = readFileSync('src/motion/MotionToggle.tsx', 'utf8')

  it('é de cliente e usa o estado global de movimento', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('useMotion()')
    expect(source).toContain('onClick={toggle}')
    expect(source).toContain('aria-pressed={state.reduced}')
  })

  it('o ícone é de pausa com as animações rodando e de play quando estão paradas', () => {
    expect(source).toContain("import { Pause, Play } from '@phosphor-icons/react'")
    expect(source).toMatch(/state\.reduced \? \(\s*<Play/)
    expect(source).toMatch(/\)\s*:\s*\(\s*<Pause/)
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
  const css = readFileSync('src/motion/motion-toggle.css', 'utf8')
  const bodyOf = (selector: string) =>
    [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
      .filter(([, raw]) =>
        raw
          .split(',')
          .map((part) => part.replace(/\s+/g, ' ').trim())
          .includes(selector),
      )
      .map(([, , body]) => body)
      .join('\n')

  it('tem o mesmo tamanho do botão de tema: 32 por 28 px e 44 px em tela de toque', () => {
    const base = bodyOf('.motion-toggle')
    expect(base).toMatch(/min-width:\s*32px/)
    expect(base).toMatch(/min-height:\s*28px/)
    expect(css).toMatch(
      /@media \(pointer: coarse\)\s*\{[\s\S]*?\.motion-toggle\s*\{[^}]*min-width:\s*44px/,
    )
    expect(css).toMatch(
      /@media \(pointer: coarse\)\s*\{[\s\S]*?\.motion-toggle\s*\{[^}]*min-height:\s*44px/,
    )
  })

  it('é quadrado, com borda de 2 px, e o ícone tem 16 px', () => {
    const base = bodyOf('.motion-toggle')
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(base).not.toContain('border-radius')
    expect(bodyOf('.motion-toggle svg')).toMatch(/width:\s*16px/)
    expect(bodyOf('.motion-toggle svg')).toMatch(/height:\s*16px/)
  })

  it('o hover inverte as cores, mas não quando o botão está desabilitado pelo sistema', () => {
    expect(bodyOf('.motion-toggle:not([aria-disabled="true"]):hover')).toContain(
      'background: var(--text)',
    )
    expect(bodyOf('.motion-toggle:hover')).toBe('')
  })

  it('quando as animações estão paradas, o botão fica preenchido', () => {
    const pressed = bodyOf('.motion-toggle[aria-pressed="true"]')
    expect(pressed).toContain('background: var(--text)')
    expect(pressed).toContain('color: var(--bg)')
  })

  it('desabilitado pelo sistema, não parece clicável', () => {
    expect(bodyOf('.motion-toggle[aria-disabled="true"]')).toContain('cursor: default')
  })

  it('tem foco visível de 3 px na cor de foco', () => {
    const ring = bodyOf('.motion-toggle:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--focus\)/)
    expect(ring).toContain('outline-offset: 3px')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
