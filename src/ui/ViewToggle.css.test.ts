import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder } from './cssRules'

const body = cssBody('src/ui/view-toggle.css')
const order = cssOrder('src/ui/view-toggle.css')

describe('estilo do botão de vista', () => {
  const GROUP = '.ui-view-toggle'
  const BUTTON = '.ui-view-toggle__button'

  it('o grupo tem a borda de controle e a sombra dura, sem recuo próprio', () => {
    const group = body(GROUP)
    expect(group).toContain('border: var(--bw) solid var(--border)')
    expect(group).toContain('box-shadow: var(--shadow-2)')
    expect(group).toContain('padding: 0')
    expect(group).toContain('margin: 0')
  })

  it('cada botão tem 46 px, sem borda própria, no fundo e no texto do tema', () => {
    const button = body(BUTTON)
    expect(button).toMatch(/width:\s*46px/)
    expect(button).toMatch(/height:\s*46px/)
    expect(button).toContain('border: 0')
    expect(button).toContain('background: var(--bg)')
    expect(button).toContain('color: var(--text)')
  })

  it('o segundo botão é separado do primeiro por uma linha da borda de controle', () => {
    expect(body(`${BUTTON} + ${BUTTON}`)).toContain('border-left: var(--bw) solid var(--border)')
  })

  it('a vista atual fica preenchida com o texto do tema', () => {
    const pressed = body(`${BUTTON}[aria-pressed="true"]`)
    expect(pressed).toContain('background: var(--text)')
    expect(pressed).toContain('color: var(--bg)')
  })

  it('no hover ganha o fundo elevado', () => {
    expect(
      body(`${BUTTON}:hover:not(:disabled, [aria-pressed="true"])`, '@media (hover: hover)'),
    ).toContain('background: var(--elevated)')
  })

  it('pressionado com o ponteiro ganha a superfície', () => {
    expect(body(`${BUTTON}:active:not(:disabled, [aria-pressed="true"])`)).toContain(
      'background: var(--surface)',
    )
  })

  it('em foco fica acima do vizinho, para ele não cobrir o contorno', () => {
    const focus = body(`${BUTTON}:focus-visible`)
    expect(focus).toContain('position: relative')
    expect(focus).toContain('z-index: 1')
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body(`${BUTTON}:focus-visible`)).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado perde a sombra e fica com contorno pontilhado', () => {
    const group = body(`${GROUP}:has(${BUTTON}:disabled)`)
    expect(group).toContain('border-style: dotted')
    expect(group).toContain('box-shadow: none')
    const disabled = body(`${BUTTON}:disabled`)
    expect(disabled).toContain('background: transparent')
    expect(disabled).toContain('color: var(--text-2)')
    expect(disabled).toContain('cursor: not-allowed')
  })

  it('desabilitado e ligado mantém uma barra no pé', () => {
    const rule = body(`${BUTTON}:disabled[aria-pressed="true"]`)
    expect(rule).toContain('box-shadow: inset 0 calc(var(--bw) * -2) 0 var(--text-2)')
  })

  it('tem alvo acima de 44 por 44 px em qualquer ponteiro', () => {
    expect(body(BUTTON)).toMatch(/width:\s*46px/)
    expect(body(BUTTON)).toMatch(/height:\s*46px/)
  })

  it('sem transição com movimento reduzido, pelo sistema ou pelo botão do site', () => {
    expect(body(BUTTON, '@media (prefers-reduced-motion: reduce)')).toContain('transition: none')
    expect(readFileSync('src/motion/motion-off.css', 'utf8')).toMatch(
      /html\[data-motion="reduced"\] \*[^{]*\{[^}]*transition-duration: 0\.01ms !important/,
    )
  })
})

describe('ordem da cascata', () => {
  it('a regra sem transição do movimento reduzido vem depois da regra base', () => {
    expect(order('.ui-view-toggle__button')).toBeGreaterThan(-1)
    expect(
      order('.ui-view-toggle__button', '@media (prefers-reduced-motion: reduce)'),
    ).toBeGreaterThan(order('.ui-view-toggle__button'))
  })

  it('o pressionado vem depois do hover, para ganhar com a mesma especificidade', () => {
    const hover = order(
      '.ui-view-toggle__button:hover:not(:disabled, [aria-pressed="true"])',
      '@media (hover: hover)',
    )
    expect(hover).toBeGreaterThan(-1)
    expect(
      order('.ui-view-toggle__button:active:not(:disabled, [aria-pressed="true"])'),
    ).toBeGreaterThan(hover)
  })
})
