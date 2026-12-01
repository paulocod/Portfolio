import { readFileSync } from 'node:fs'
import type { ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody, cssOrder } from './cssRules'
import ViewToggle from './ViewToggle'

const body = cssBody('src/ui/view-toggle.css')
const order = cssOrder('src/ui/view-toggle.css')

const render = (value: 'grid' | 'list', disabled = false) =>
  renderToString(
    <ViewToggle
      value={value}
      onChange={() => undefined}
      label="Vista"
      gridLabel="Grade"
      listLabel="Lista"
      disabled={disabled}
    />,
  )

const buttons = (html: string): string[] => html.match(/<button[^>]*>/g) ?? []

describe('ViewToggle renderizado no servidor', () => {
  it('é um fieldset com o rótulo das props e dois button que não enviam formulário', () => {
    const html = render('grid')
    expect(html).toMatch(/^<fieldset aria-label="Vista" class="ui-view-toggle">/)
    expect(buttons(html)).toHaveLength(2)
    for (const button of buttons(html)) expect(button).toContain('type="button"')
  })

  it('cada botão tem o rótulo das props e informa a vista atual em aria-pressed', () => {
    const [grid, list] = buttons(render('grid'))
    expect(grid).toContain('aria-label="Grade"')
    expect(grid).toContain('aria-pressed="true"')
    expect(list).toContain('aria-label="Lista"')
    expect(list).toContain('aria-pressed="false"')
    const [gridOff, listOn] = buttons(render('list'))
    expect(gridOff).toContain('aria-pressed="false"')
    expect(listOn).toContain('aria-pressed="true"')
  })

  it('os ícones são decorativos', () => {
    expect(render('grid').match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(2)
  })

  it('desabilitado vale para os dois botões', () => {
    for (const button of buttons(render('grid', true))) expect(button).toContain('disabled=""')
  })
})

describe('vista em formulário GET', () => {
  const html = renderToString(
    <ViewToggle
      value="list"
      name="vista"
      values={{ grid: 'grade', list: 'lista' }}
      label="Vista"
      gridLabel="Grade"
      listLabel="Lista"
    />,
  )

  it('com name, os dois botões enviam o formulário com o nome e o valor de cada vista', () => {
    const [grid, list] = buttons(html)
    for (const button of [grid, list]) {
      expect(button).toContain('type="submit"')
      expect(button).toContain('name="vista"')
    }
    expect(grid).toContain('value="grade"')
    expect(list).toContain('value="lista"')
  })

  it('continua informando a vista atual em aria-pressed', () => {
    const [grid, list] = buttons(html)
    expect(grid).toContain('aria-pressed="false"')
    expect(list).toContain('aria-pressed="true"')
  })

  it('sem onChange, não liga clique, para poder ser usado no servidor', () => {
    const group = ViewToggle({
      value: 'grid',
      name: 'vista',
      label: 'Vista',
      gridLabel: 'Grade',
      listLabel: 'Lista',
    }) as ReactElement<{ children: ReactElement<{ onClick?: unknown; value?: string }>[] }>
    for (const button of group.props.children) expect(button.props.onClick).toBeUndefined()
    expect(group.props.children.map((button) => button.props.value)).toEqual(['grid', 'list'])
  })
})

describe('troca de vista', () => {
  it('o clique em cada botão chama onChange com a vista dele', () => {
    const chosen: string[] = []
    const group = ViewToggle({
      value: 'grid',
      onChange: (view) => chosen.push(view),
      label: 'Vista',
      gridLabel: 'Grade',
      listLabel: 'Lista',
    }) as ReactElement<{ children: ReactElement<{ onClick: () => void }>[] }>
    for (const button of group.props.children) button.props.onClick()
    expect(chosen).toEqual(['grid', 'list'])
  })
})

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
