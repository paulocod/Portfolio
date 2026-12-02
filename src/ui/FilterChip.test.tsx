import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder } from './cssRules'
import FilterChip from './FilterChip'

const body = cssBody('src/ui/filter-chip.css')
const order = cssOrder('src/ui/filter-chip.css')

describe('FilterChip renderizado no servidor', () => {
  it('é um button que não envia formulário, com o texto das props', () => {
    const html = renderToString(<FilterChip pressed={false}>Backend</FilterChip>)
    expect(html).toMatch(/^<button[^>]*type="button"[^>]*>Backend<\/button>$/)
    expect(html).toContain('class="ui-chip"')
  })

  it('informa o estado em aria-pressed', () => {
    expect(renderToString(<FilterChip pressed>a</FilterChip>)).toContain('aria-pressed="true"')
    expect(renderToString(<FilterChip pressed={false}>a</FilterChip>)).toContain(
      'aria-pressed="false"',
    )
  })

  it('envia formulário GET quando recebe type submit, com nome e valor', () => {
    const html = renderToString(
      <FilterChip pressed={false} type="submit" name="tema" value="iot">
        IoT
      </FilterChip>,
    )
    expect(html).toMatch(/^<button[^>]*type="submit"[^>]*>IoT<\/button>$/)
    expect(html).toContain('name="tema"')
    expect(html).toContain('value="iot"')
    expect(html).not.toContain('type="button"')
  })

  it('pode vir desabilitado', () => {
    expect(
      renderToString(
        <FilterChip pressed={false} disabled>
          a
        </FilterChip>,
      ),
    ).toContain('disabled=""')
  })
})

describe('estilo do chip', () => {
  it('usa a borda de controle e o texto do tema', () => {
    const base = body('.ui-chip')
    expect(base).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(base).toContain('color: var(--text)')
    expect(base).toContain('padding: var(--space-2) var(--space-3)')
  })

  it('no hover ganha o fundo elevado', () => {
    expect(
      body('.ui-chip:hover:not(:disabled, [aria-pressed="true"])', '@media (hover: hover)'),
    ).toContain('background: var(--elevated)')
  })

  it('usa a fonte mono em negrito e caixa alta', () => {
    const base = body('.ui-chip')
    expect(base).toContain('font-family: var(--font-mono)')
    expect(base).toContain('font-weight: 700')
    expect(base).toContain('text-transform: uppercase')
    expect(base).not.toContain('letter-spacing')
  })

  it('ligado fica preenchido com o texto do tema', () => {
    const pressed = body('.ui-chip[aria-pressed="true"]')
    expect(pressed).toContain('background: var(--text)')
    expect(pressed).toContain('color: var(--bg)')
  })

  it('pressionado com o ponteiro ganha a superfície', () => {
    expect(body('.ui-chip:active:not(:disabled, [aria-pressed="true"])')).toContain(
      'background: var(--surface)',
    )
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body('.ui-chip:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado tem contorno pontilhado', () => {
    const disabled = body('.ui-chip:disabled')
    expect(disabled).toContain('border-style: dotted')
    expect(disabled).toContain('background: transparent')
    expect(disabled).toContain('color: var(--text-2)')
    expect(disabled).toContain('cursor: not-allowed')
  })

  it('desabilitado e ligado mantém uma barra no pé, distinta do contorno pontilhado', () => {
    const rule = body('.ui-chip:disabled[aria-pressed="true"]')
    expect(rule).toContain('box-shadow: inset 0 calc(var(--bw) * -2) 0 var(--text-2)')
    expect(rule).not.toContain('border-style')
  })

  it('tem alvo de 44 px em tela de toque', () => {
    expect(body('.ui-chip', '@media (pointer: coarse)')).toMatch(/min-height:\s*44px/)
  })

  it('sem transição com movimento reduzido, pelo sistema ou pelo botão do site', () => {
    expect(body('.ui-chip', '@media (prefers-reduced-motion: reduce)')).toContain(
      'transition: none',
    )
    expect(readFileSync('src/motion/motion-off.css', 'utf8')).toMatch(
      /html\[data-motion="reduced"\] \*[^{]*\{[^}]*transition-duration: 0\.01ms !important/,
    )
  })
})

describe('ordem da cascata', () => {
  it('a regra sem transição do movimento reduzido vem depois da regra base', () => {
    expect(order('.ui-chip')).toBeGreaterThan(-1)
    expect(order('.ui-chip', '@media (prefers-reduced-motion: reduce)')).toBeGreaterThan(
      order('.ui-chip'),
    )
  })

  it('o pressionado vem depois do hover, para ganhar com a mesma especificidade', () => {
    const hover = order(
      '.ui-chip:hover:not(:disabled, [aria-pressed="true"])',
      '@media (hover: hover)',
    )
    expect(hover).toBeGreaterThan(-1)
    expect(order('.ui-chip:active:not(:disabled, [aria-pressed="true"])')).toBeGreaterThan(hover)
  })
})
