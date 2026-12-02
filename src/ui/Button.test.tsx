import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Button, { buttonClassName } from './Button'
import { cssBody, cssOrder } from './cssRules'

const body = cssBody('src/ui/button.css')
const order = cssOrder('src/ui/button.css')
const ENABLED_HOVER = '.ui-button:hover:not(:disabled)'
const ENABLED_ACTIVE = '.ui-button:active:not(:disabled)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'
const PAUSED = 'html[data-motion="reduced"]'

describe('Button renderizado no servidor', () => {
  it('é um button que não envia formulário, com o texto das props', () => {
    const html = renderToString(<Button>Ver projetos</Button>)
    expect(html).toMatch(/^<button[^>]*type="button"[^>]*>Ver projetos<\/button>$/)
  })

  it('o principal é o padrão e o secundário vem por variante', () => {
    expect(renderToString(<Button>a</Button>)).toContain('class="ui-button ui-button--primary"')
    expect(renderToString(<Button variant="secondary">a</Button>)).toContain(
      'class="ui-button ui-button--secondary"',
    )
  })

  it('aceita submit, desabilitado e classe extra de layout', () => {
    const html = renderToString(
      <Button type="submit" disabled className="cta">
        a
      </Button>,
    )
    expect(html).toContain('type="submit"')
    expect(html).toContain('disabled=""')
    expect(html).toContain('class="ui-button ui-button--primary cta"')
  })

  it('a classe serve para link com cara de botão', () => {
    expect(buttonClassName('secondary')).toBe('ui-button ui-button--secondary')
  })
})

describe('estilo do botão', () => {
  it('principal sem borda, no laranja, com sombra dura de 6 px na cor de sombra', () => {
    const base = body('.ui-button')
    expect(base).toContain('border: 0')
    expect(base).toContain('background: var(--accent)')
    expect(base).toContain('color: var(--on-accent)')
    expect(base).toContain('box-shadow: var(--shadow-2)')
    expect(base).toMatch(/min-height:\s*52px/)
    expect(base).toContain('padding: 0 var(--space-4)')
  })

  it('secundário na superfície, com a borda de controle e a mesma sombra', () => {
    const secondary = body('.ui-button--secondary')
    expect(secondary).toContain('border: var(--bw) solid var(--border)')
    expect(secondary).toContain('background: var(--surface)')
    expect(secondary).toContain('color: var(--text)')
    expect(body('.ui-button')).toContain('box-shadow: var(--shadow-2)')
    expect(secondary).not.toContain('box-shadow')
  })

  it('usa a fonte, o tamanho e o espaçamento de letra do botão', () => {
    const base = body('.ui-button')
    expect(base).toContain('font-family: var(--font-mono)')
    expect(base).toContain('font-size: var(--fs-button)')
    expect(base).toContain('letter-spacing: var(--ls-button)')
  })

  it('no hover sobe 4 px na diagonal em 160 ms, e a sombra fica', () => {
    const hover = body(ENABLED_HOVER, '@media (hover: hover)')
    expect(hover).toContain('transform: translate(-4px, -4px)')
    expect(hover).not.toContain('box-shadow')
    expect(body('.ui-button')).toMatch(/transition:[^;]*transform 160ms/)
  })

  it('pressionado afunda 4 px na diagonal e perde a sombra', () => {
    const active = body('.ui-button:active:not(:disabled)')
    expect(active).toContain('transform: translate(4px, 4px)')
    expect(active).toContain('box-shadow: none')
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body('.ui-button:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado perde sombra e cor, com contorno pontilhado da borda de controle', () => {
    const disabled = body('.ui-button:disabled')
    expect(disabled).toContain('border: var(--bw) dotted var(--border)')
    expect(disabled).toContain('background: transparent')
    expect(disabled).toContain('color: var(--text-2)')
    expect(disabled).toContain('box-shadow: none')
    expect(disabled).toContain('transform: none')
    expect(disabled).toContain('cursor: not-allowed')
  })

  it('o desabilitado é só o disabled nativo, sem regra de aria-disabled', () => {
    expect(readFileSync('src/ui/button.css', 'utf8')).not.toContain('aria-disabled')
  })

  it('tem alvo de 44 px em tela de toque', () => {
    expect(body('.ui-button')).toMatch(/min-height:\s*52px/)
  })

  it('sem deslocamento nem transição com movimento reduzido, pelo sistema', () => {
    expect(body('.ui-button', REDUCED)).toContain('transition: none')
    expect(body(ENABLED_HOVER, REDUCED)).toContain('transform: none')
    expect(body(ENABLED_ACTIVE, REDUCED)).toContain('transform: none')
  })

  it('sem deslocamento nem transição com as animações paradas pelo botão do site', () => {
    expect(readFileSync('src/motion/motion-off.css', 'utf8')).toMatch(
      /html\[data-motion="reduced"\] \*[^{]*\{[^}]*transition-duration: 0\.01ms !important/,
    )
    expect(body(`${PAUSED} ${ENABLED_HOVER}`)).toContain('transform: none')
    expect(body(`${PAUSED} ${ENABLED_ACTIVE}`)).toContain('transform: none')
  })
})

describe('ordem da cascata do botão', () => {
  const hover = order(ENABLED_HOVER, '@media (hover: hover)')

  it('a regra de hover existe', () => {
    expect(hover).toBeGreaterThan(-1)
  })

  it('o pressionado vem depois do hover, para ganhar com a mesma especificidade', () => {
    expect(order('.ui-button:active:not(:disabled)')).toBeGreaterThan(hover)
  })

  it('o movimento reduzido vem depois do hover, pelo sistema e pelo botão do site', () => {
    expect(order(ENABLED_HOVER, REDUCED)).toBeGreaterThan(hover)
    expect(order('.ui-button', REDUCED)).toBeGreaterThan(order('.ui-button'))
    expect(order(`${PAUSED} ${ENABLED_HOVER}`)).toBeGreaterThan(hover)
    expect(order(ENABLED_ACTIVE, REDUCED)).toBeGreaterThan(order(ENABLED_ACTIVE))
    expect(order(`${PAUSED} ${ENABLED_ACTIVE}`)).toBeGreaterThan(order(ENABLED_ACTIVE))
  })
})
