import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MENU_TOGGLE_EASING, MENU_TOGGLE_MS } from './menuToggle'

const css = readFileSync('src/motion/menu-toggle.css', 'utf8')

const bodyOf = (selector: string, reduced = false): string => {
  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)')
  const found: string[] = []
  for (const match of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const inReduced = reducedStart !== -1 && (match.index ?? 0) > reducedStart
    if (inReduced !== reduced) continue
    for (const part of match[1].split(',')) {
      if (part.replace(/\s+/g, ' ').trim() === selector) found.push(match[2])
    }
  }
  return found.join('\n')
}

describe('botão do menu', () => {
  it('tem alvo de pelo menos 44 px', () => {
    const body = bodyOf('.menu-toggle')
    expect(body).toMatch(/min-width:\s*44px/)
    expect(body).toMatch(/min-height:\s*44px/)
  })

  it('usa os tokens de superfície, borda e texto', () => {
    const body = bodyOf('.menu-toggle')
    expect(body).toContain('background: var(--surface)')
    expect(body).toContain('color: var(--text)')
    expect(body).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
  })

  it('o foco visível usa o token --focus com 3 px', () => {
    expect(bodyOf('.menu-toggle:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })
})

describe('morphing das barras', () => {
  it('as barras giram em torno do centro do ícone', () => {
    expect(bodyOf('.menu-toggle__bar')).toContain('transform-origin: 12px 12px')
  })

  it('a transição leva 240 ms em ease-in-out', () => {
    expect(bodyOf('.menu-toggle__bar')).toContain(
      `transition: transform ${MENU_TOGGLE_MS}ms ${MENU_TOGGLE_EASING}`,
    )
  })

  it('aberto, cada barra desce ao centro e gira 45 graus para formar o X', () => {
    const top = bodyOf('.menu-toggle[data-open="true"] .menu-toggle__bar--top')
    const bottom = bodyOf('.menu-toggle[data-open="true"] .menu-toggle__bar--bottom')
    expect(top).toMatch(/transform:\s*rotate\(45deg\) translateY\(4px\)/)
    expect(bottom).toMatch(/transform:\s*rotate\(-45deg\) translateY\(-4px\)/)
  })

  it('fechado, as barras ficam no lugar', () => {
    expect(css).not.toMatch(/data-open="false"[^{]*\{[^}]*transform/)
  })
})

describe('reduzir movimento', () => {
  it('a troca de ícone é direta, sem transição', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(bodyOf('.menu-toggle__bar', true)).toContain('transition: none')
  })
})

describe('só tokens', () => {
  it('não usa !important, cor nem fonte soltas', () => {
    expect(css).not.toContain('!important')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|font-family:/)
  })
})
