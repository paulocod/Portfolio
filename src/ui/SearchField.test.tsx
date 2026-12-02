import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder, rulesOf } from './cssRules'
import SearchField from './SearchField'

const body = cssBody('src/ui/search-field.css')
const order = cssOrder('src/ui/search-field.css')

const idOf = (html: string): string => /<input[^>]*id="([^"]+)"/.exec(html)?.[1] ?? ''

describe('SearchField renderizado no servidor', () => {
  it('é um input de busca com rótulo ligado pelo id', () => {
    const html = renderToString(<SearchField label="Buscar artigos" />)
    const id = idOf(html)
    expect(id).not.toBe('')
    expect(html).toMatch(/<input[^>]*type="search"/)
    expect(html).toContain(`<label for="${id}" class="ui-search__label">Buscar artigos</label>`)
  })

  it('aceita id, nome, placeholder e valor das props', () => {
    const html = renderToString(
      <SearchField
        label="Buscar"
        id="busca"
        name="q"
        placeholder="react, sql"
        defaultValue="sql"
      />,
    )
    expect(html).toContain('for="busca"')
    expect(html).toMatch(/<input[^>]*id="busca"/)
    expect(html).toContain('name="q"')
    expect(html).toContain('placeholder="react, sql"')
    expect(html).toContain('value="sql"')
  })

  it('o rótulo pode ficar só para leitor de tela, sem sair do HTML', () => {
    const html = renderToString(<SearchField label="Buscar" hideLabel />)
    expect(html).toContain('class="ui-search__label ui-search__label--hidden">Buscar</label>')
  })

  it('o ícone é decorativo', () => {
    expect(renderToString(<SearchField label="Buscar" />)).toMatch(/<svg[^>]*aria-hidden="true"/)
  })

  it('pode vir desabilitado', () => {
    expect(renderToString(<SearchField label="Buscar" disabled />)).toMatch(
      /<input[^>]*disabled=""/,
    )
  })
})

describe('estilo do campo de busca', () => {
  const BOX = '.ui-search__box'
  const hoverRule = rulesOf(readFileSync('src/ui/search-field.css', 'utf8')).find(
    (rule) =>
      rule.media === '@media (hover: hover)' &&
      rule.selectors.some((selector) => selector.startsWith(`${BOX}:hover`)),
  )
  const HOVER = hoverRule?.selectors.join(', ') ?? ''
  const INPUT = '.ui-search__input'

  it('a caixa tem 46 px, a borda de controle e o fundo de superfície', () => {
    const box = body(BOX)
    expect(box).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(box).toContain('background: var(--surface)')
    expect(box).toMatch(/min-height:\s*46px/)
    expect(box).toContain('padding: 0 var(--space-3)')
    expect(box).toContain('color: var(--text-2)')
  })

  it('o campo não tem borda própria e usa a fonte mono e o texto do tema', () => {
    const input = body(INPUT)
    expect(input).toContain('border: 0')
    expect(input).toContain('background: transparent')
    expect(input).toContain('color: var(--text)')
    expect(input).toContain('font-family: var(--font-mono)')
    expect(input).toContain('font-size: var(--fs-sm)')
  })

  it('no hover a borda vai para a cor do texto', () => {
    expect(hoverRule?.body).toContain('border-color: var(--text)')
  })

  it('o hover não vale em foco, em erro nem desabilitado, para não apagar esses sinais', () => {
    expect(HOVER).toMatch(/:not\(\s*:focus-within,/)
    expect(HOVER).toContain('[aria-invalid="true"]')
    expect(HOVER).toContain(':disabled')
  })

  it('em foco a borda fica azul com um anel de 3 px, e o campo não desenha outro contorno', () => {
    const focus = body(`${BOX}:focus-within`)
    expect(focus).toContain('border-color: var(--focus)')
    expect(focus).toContain('box-shadow: 0 0 0 3px var(--focus)')
    expect(body(`${INPUT}:focus-visible`)).toContain('outline: 2px solid transparent')
  })

  it('esconde o x nativo do campo de busca', () => {
    const cancel = body(`${INPUT}::-webkit-search-cancel-button`)
    expect(cancel).toContain('display: none')
    expect(cancel).toContain('appearance: none')
  })

  it('com erro a borda fica no laranja', () => {
    expect(body(`${BOX}:has(${INPUT}[aria-invalid="true"])`)).toContain(
      'border-color: var(--accent)',
    )
  })

  it('desabilitado tem contorno pontilhado e fundo transparente', () => {
    const disabled = body(`${BOX}:has(${INPUT}:disabled)`)
    expect(disabled).toContain('border-style: dotted')
    expect(disabled).toContain('background: transparent')
    expect(body(`${INPUT}:disabled`)).toContain('cursor: not-allowed')
  })

  it('o rótulo escondido continua acessível', () => {
    const hidden = body('.ui-search__label--hidden')
    expect(hidden).toContain('position: absolute')
    expect(hidden).toContain('clip-path: inset(50%)')
    expect(hidden).not.toContain('display: none')
  })

  it('tem alvo acima de 44 px em qualquer ponteiro', () => {
    expect(body(BOX)).toMatch(/min-height:\s*46px/)
  })

  it('sem transição com movimento reduzido, pelo sistema ou pelo botão do site', () => {
    expect(body(BOX, '@media (prefers-reduced-motion: reduce)')).toContain('transition: none')
    expect(readFileSync('src/motion/motion-off.css', 'utf8')).toMatch(
      /html\[data-motion="reduced"\] \*[^{]*\{[^}]*transition-duration: 0\.01ms !important/,
    )
  })
})

describe('ordem da cascata', () => {
  it('a regra sem transição do movimento reduzido vem depois da regra base', () => {
    expect(order('.ui-search__box')).toBeGreaterThan(-1)
    expect(order('.ui-search__box', '@media (prefers-reduced-motion: reduce)')).toBeGreaterThan(
      order('.ui-search__box'),
    )
  })
})

describe('alvo de toque do campo de busca', () => {
  it('o campo ocupa a altura toda da caixa, e não só a linha do texto', () => {
    expect(body('.ui-search__input')).toContain('align-self: stretch')
  })
})
