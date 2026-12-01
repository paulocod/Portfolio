import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder } from './cssRules'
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
  const INPUT = '.ui-search__input'

  it('usa a borda de controle, o fundo e o texto do tema', () => {
    const input = body(INPUT)
    expect(input).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(input).toContain('background: var(--bg)')
    expect(input).toContain('color: var(--text)')
    expect(input).toContain('font-size: var(--fs-sm)')
  })

  it('no hover a borda vai para a cor do texto', () => {
    expect(body(`${INPUT}:hover:not(:disabled)`, '@media (hover: hover)')).toContain(
      'border-color: var(--text)',
    )
  })

  it('tem foco visível com a cor de foco do token', () => {
    expect(body(`${INPUT}:focus-visible`)).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('desabilitado tem contorno pontilhado', () => {
    const disabled = body(`${INPUT}:disabled`)
    expect(disabled).toContain('border-style: dotted')
    expect(disabled).toContain('cursor: not-allowed')
  })

  it('o rótulo escondido continua acessível', () => {
    const hidden = body('.ui-search__label--hidden')
    expect(hidden).toContain('position: absolute')
    expect(hidden).toContain('clip-path: inset(50%)')
    expect(hidden).not.toContain('display: none')
  })

  it('tem alvo de 44 px em tela de toque', () => {
    expect(body(INPUT, '@media (pointer: coarse)')).toMatch(/min-height:\s*44px/)
  })

  it('sem transição com movimento reduzido', () => {
    expect(body(INPUT, '@media (prefers-reduced-motion: reduce)')).toContain('transition: none')
  })
})

describe('ordem da cascata', () => {
  it('a regra sem transição do movimento reduzido vem depois da regra base', () => {
    expect(order('.ui-search__input')).toBeGreaterThan(-1)
    expect(order('.ui-search__input', '@media (prefers-reduced-motion: reduce)')).toBeGreaterThan(
      order('.ui-search__input'),
    )
  })
})
