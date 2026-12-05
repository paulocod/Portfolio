import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const source = readFileSync('src/components/layout/MobileMenu.tsx', 'utf8')
const header = readFileSync('src/components/layout/SiteHeaderView.tsx', 'utf8')

describe('abrir e fechar', () => {
  it('é um componente de cliente e o botão só abre; o fechar fica no painel', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('onClick={() => setOpen(true)}')
    expect(source).toContain('onClick={() => close(true)}')
  })

  it('ao abrir, o foco vai para o botão de fechar; ao fechar pelo teclado ou pelo botão, volta ao que abriu', () => {
    expect(source).toContain('closeButton.current?.focus()')
    expect(source).toContain("opener.current?.querySelector('button')?.focus()")
  })
})

describe('teclado', () => {
  it('Esc fecha e devolve o foco', () => {
    expect(source).toContain('if (isEscape(event))')
    expect(source).toMatch(/isEscape\(event\)\)\s*\{\s*event\.preventDefault\(\)\s*close\(true\)/)
  })

  it('Tab e Shift+Tab ficam presos nos itens do painel', () => {
    expect(source).toContain("event.key !== 'Tab'")
    expect(source).toContain('shift: event.shiftKey')
    expect(source).toContain('panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)')
    expect(source).toContain("const FOCUSABLE = 'a[href], button:not([disabled])'")
  })

  it('o ouvinte de teclado só existe com o menu aberto e sai ao fechar', () => {
    expect(source).toContain('if (!open) return')
    expect(source).toContain("document.addEventListener('keydown', onKeyDown)")
    expect(source).toContain("document.removeEventListener('keydown', onKeyDown)")
  })
})

describe('fechamento automático', () => {
  it('fecha ao navegar para outra página', () => {
    expect(source).toContain(
      'shouldCloseOnNavigation({ open, previous: previousPath.current, current: pathname })',
    )
    expect(source).toContain('previousPath.current = pathname')
  })

  it('fecha ao chegar à largura do desktop, e solta o ouvinte ao sair', () => {
    expect(source).toContain('window.matchMedia(MENU_DESKTOP_QUERY)')
    expect(source).toContain("media.addEventListener('change', onWide)")
    expect(source).toContain("media.removeEventListener('change', onWide)")
  })
})

describe('rolagem da página', () => {
  it('marca o html com data-menu-open enquanto aberto e remove ao sair', () => {
    expect(source).toContain("document.documentElement.setAttribute('data-menu-open', 'true')")
    expect(source).toContain("document.documentElement.removeAttribute('data-menu-open')")
  })
})

describe('links', () => {
  it('nenhum link do painel liga o prefetch, como o nav do desktop', () => {
    expect(source.match(/<Link\b/g)).toHaveLength(3)
    expect(source.match(/prefetch=\{false\}/g)).toHaveLength(3)
  })

  it('tocar em qualquer link do painel fecha o menu sem mexer no foco, mesmo para a página atual', () => {
    expect(source.match(/onClick=\{\(\) => close\(false\)\}/g)).toHaveLength(3)
  })
})

describe('fechamento por redimensionamento', () => {
  it('se o foco estava no painel, passa ao logo do cabeçalho, que continua visível', () => {
    expect(source).toContain('panel.current?.contains(document.activeElement)')
    expect(source).toContain(
      "document.querySelector<HTMLElement>('.site-header .site-logo')?.focus()",
    )
  })
})

describe('no cabeçalho', () => {
  it('o menu fica na barra principal, depois do nav horizontal', () => {
    expect(header).toContain("import { MobileMenu } from './MobileMenu'")
    expect(header.indexOf('<PrimaryNav')).toBeLessThan(header.indexOf('<MobileMenu'))
  })
})
