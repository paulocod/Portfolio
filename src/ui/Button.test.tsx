import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Button, { buttonClassName } from './Button'
import { cssBody, cssOrder } from './cssRules'

const body = cssBody('src/ui/button.css')
const order = cssOrder('src/ui/button.css')
const ENABLED_HOVER = '.ui-button:hover:not(:disabled)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'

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
  it('principal no laranja, com contorno escuro e sombra dura de 4 px na cor do texto', () => {
    const base = body('.ui-button')
    expect(base).toContain('background: var(--accent)')
    expect(base).toContain('color: var(--on-accent)')
    expect(base).toContain('border: var(--bw) solid var(--on-accent)')
    expect(base).toContain('box-shadow: 4px 4px 0 var(--text)')
  })

  it('secundário transparente, com borda na cor do texto e sombra dura neutra de 4 px', () => {
    const secondary = body('.ui-button--secondary')
    expect(secondary).toContain('background: transparent')
    expect(secondary).toContain('border-color: var(--text)')
    expect(secondary).toContain('color: var(--text)')
    expect(secondary).toContain('box-shadow: 4px 4px 0 var(--divider)')
  })

  it('usa a fonte, o tamanho e o espaçamento de letra do botão', () => {
    const base = body('.ui-button')
    expect(base).toContain('font-family: var(--font-mono)')
    expect(base).toContain('font-size: var(--fs-button)')
    expect(base).toContain('letter-spacing: var(--ls-button)')
  })

  it('no hover sobe 4 px em 160 ms', () => {
    expect(body(ENABLED_HOVER, '@media (hover: hover)')).toContain('transform: translateY(-4px)')
    expect(body('.ui-button')).toMatch(/transition:[^;]*transform 160ms/)
  })

  it('no hover a sombra acompanha o botão, sem mudar de tamanho', () => {
    expect(body(ENABLED_HOVER, '@media (hover: hover)')).not.toContain('box-shadow')
  })

  it('pressionado volta ao lugar e perde a sombra', () => {
    const active = body('.ui-button:active:not(:disabled)')
    expect(active).toContain('transform: none')
    expect(active).toContain('box-shadow: none')
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body('.ui-button:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado tem contorno pontilhado e sem preenchimento', () => {
    const disabled = body('.ui-button:disabled')
    expect(disabled).toContain('border-style: dotted')
    expect(disabled).toContain('background: transparent')
    expect(disabled).toContain('cursor: not-allowed')
    expect(disabled).toContain('box-shadow: none')
  })

  it('o desabilitado é só o disabled nativo, sem regra de aria-disabled', () => {
    expect(readFileSync('src/ui/button.css', 'utf8')).not.toContain('aria-disabled')
  })

  it('tem alvo de 44 px em tela de toque', () => {
    expect(body('.ui-button', '@media (pointer: coarse)')).toMatch(/min-height:\s*44px/)
  })

  it('sem deslocamento com movimento reduzido, pelo sistema ou pelo botão do site', () => {
    expect(body(ENABLED_HOVER, REDUCED)).toContain('transform: none')
    expect(body('.ui-button', REDUCED)).toContain('transition: none')
    expect(body(`html[data-motion="reduced"] ${ENABLED_HOVER}`)).toContain('transform: none')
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
    expect(order(`html[data-motion="reduced"] ${ENABLED_HOVER}`)).toBeGreaterThan(hover)
  })
})
