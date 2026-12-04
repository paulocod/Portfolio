import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('estilo do botão', () => {
  const css = readFileSync('src/theme/theme-toggle.css', 'utf8')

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
