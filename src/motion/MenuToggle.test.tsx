import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import MenuToggle from './MenuToggle'

const render = (props: { open?: boolean; controls?: string } = {}) =>
  renderToString(
    <MenuToggle
      label="Abrir menu"
      onToggle={() => {}}
      open={props.open ?? false}
      controls={props.controls}
    />,
  )

describe('botão do menu no servidor', () => {
  it('é um botão com nome acessível e fechado por padrão', () => {
    const html = render()
    expect(html).toMatch(/^<button[^>]*type="button"/)
    expect(html).toContain('aria-label="Abrir menu"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('data-open="false"')
  })

  it('aberto, anuncia o estado e marca o X', () => {
    const html = render({ open: true })
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('data-open="true"')
  })

  it('aponta para o menu que controla, quando informado', () => {
    expect(render({ controls: 'menu-principal' })).toContain('aria-controls="menu-principal"')
    expect(render()).not.toContain('aria-controls')
  })

  it('o ícone são duas barras decorativas', () => {
    const html = render()
    expect(html).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*focusable="false"|<svg[^>]*focusable="false"[^>]*aria-hidden="true"/,
    )
    expect(html).toContain('menu-toggle__bar--top')
    expect(html).toContain('menu-toggle__bar--bottom')
    expect(html.match(/<line /g)).toHaveLength(2)
  })

  it('pede o cursor de link', () => {
    expect(render()).toContain('data-cursor="link"')
  })
})

describe('módulo', () => {
  const source = readFileSync('src/motion/MenuToggle.tsx', 'utf8')

  it('carrega o próprio CSS, como o botão de tema', () => {
    expect(source).toContain("import './menu-toggle.css'")
  })

  it('é de cliente e não usa biblioteca de animação nem estado interno', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion|useState/)
  })
})
