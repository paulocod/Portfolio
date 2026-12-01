import { readFileSync } from 'node:fs'
import { X } from '@phosphor-icons/react/ssr'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder } from './cssRules'
import IconButton from './IconButton'

const body = cssBody('src/ui/icon-button.css')
const order = cssOrder('src/ui/icon-button.css')
const BUTTON = '.ui-icon-button'

describe('IconButton renderizado no servidor', () => {
  it('é um button que não envia formulário, com nome acessível das props', () => {
    const html = renderToString(<IconButton label="Fechar" icon={<X />} />)
    expect(html).toMatch(/^<button[^>]*type="button"/)
    expect(html).toContain('class="ui-icon-button"')
    expect(html).toContain('aria-label="Fechar"')
    expect(html).toContain('title="Fechar"')
  })

  it('o ícone fica escondido do leitor de tela', () => {
    expect(renderToString(<IconButton label="Fechar" icon={<X />} />)).toMatch(
      /<span class="ui-icon-button__icon" aria-hidden="true"><svg/,
    )
  })

  it('pode vir desabilitado', () => {
    expect(renderToString(<IconButton label="Fechar" icon={<X />} disabled />)).toContain(
      'disabled=""',
    )
  })
})

describe('estilo do botão de ícone', () => {
  it('é quadrado de 40 px, na superfície, com a borda de controle e o texto do tema', () => {
    const base = body(BUTTON)
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(base).toContain('background: var(--surface)')
    expect(base).toContain('color: var(--text)')
    expect(base).toMatch(/min-width:\s*40px/)
    expect(base).toMatch(/min-height:\s*40px/)
  })

  it('no hover ganha o fundo elevado', () => {
    const hover = body(
      `${BUTTON}:hover:not(:disabled, [aria-pressed="true"])`,
      '@media (hover: hover)',
    )
    expect(hover).toContain('background: var(--elevated)')
  })

  it('ligado não perde o preenchimento no hover', () => {
    expect(body(`${BUTTON}:hover:not(:disabled)`, '@media (hover: hover)')).toBe('')
  })

  it('pressionado e ligado ficam preenchidos com o texto do tema', () => {
    for (const selector of [`${BUTTON}:active:not(:disabled)`, `${BUTTON}[aria-pressed="true"]`]) {
      expect(body(selector), selector).toContain('background: var(--text)')
      expect(body(selector), selector).toContain('color: var(--bg)')
    }
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body(`${BUTTON}:focus-visible`)).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado tem contorno pontilhado', () => {
    const disabled = body(`${BUTTON}:disabled`)
    expect(disabled).toContain('border-style: dotted')
    expect(disabled).toContain('background: transparent')
    expect(disabled).toContain('color: var(--text-2)')
    expect(disabled).toContain('cursor: not-allowed')
  })

  it('tem alvo de 44 por 44 px em tela de toque', () => {
    const coarse = body(BUTTON, '@media (pointer: coarse)')
    expect(coarse).toMatch(/min-width:\s*44px/)
    expect(coarse).toMatch(/min-height:\s*44px/)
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
    expect(order('.ui-icon-button')).toBeGreaterThan(-1)
    expect(order('.ui-icon-button', '@media (prefers-reduced-motion: reduce)')).toBeGreaterThan(
      order('.ui-icon-button'),
    )
  })

  it('o pressionado vem depois do hover, para ganhar com a mesma especificidade', () => {
    const hover = order(
      '.ui-icon-button:hover:not(:disabled, [aria-pressed="true"])',
      '@media (hover: hover)',
    )
    expect(hover).toBeGreaterThan(-1)
    expect(order('.ui-icon-button:active:not(:disabled)')).toBeGreaterThan(hover)
  })
})
