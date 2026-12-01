import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RoleDisclosureView } from './RoleDisclosure'

const render = (enhanced: boolean, expanded: boolean, toggled = false) =>
  renderToStaticMarkup(
    <RoleDisclosureView
      id="role-x"
      company="Empresa"
      title="Engenheiro"
      bodyClassName="experience-role__body"
      enhanced={enhanced}
      expanded={expanded}
      toggled={toggled}
      onToggle={() => undefined}
    >
      <p>conteúdo</p>
    </RoleDisclosureView>,
  )

describe('cargo sem JavaScript', () => {
  it('abre e fecha por details e summary, com o título da empresa no summary', () => {
    const html = render(false, true)
    expect(html).toMatch(/^<details class="experience-role__details" open="">/)
    expect(html).toMatch(
      /<summary class="experience-role__summary"><h2 class="experience-role__company">Empresa<\/h2>/,
    )
  })
})

describe('cargo com JavaScript', () => {
  it('o título é um h2 de verdade com um botão de abrir dentro, fora de qualquer summary', () => {
    const html = render(true, false)
    expect(html).not.toContain('<details')
    expect(html).not.toContain('<summary')
    expect(html).toMatch(
      /<h2 class="experience-role__heading"><button type="button" class="experience-role__summary" aria-expanded="false" aria-controls="role-x"><span class="experience-role__company">Empresa<\/span>/,
    )
  })

  it('fechado, o corpo fica oculto; aberto, aparece e marca o estado', () => {
    expect(render(true, false)).toMatch(/<div id="role-x" class="experience-role__body" hidden="">/)
    const open = render(true, true)
    expect(open).toMatch(/<div class="experience-role__details" data-open="">/)
    expect(open).toContain('aria-expanded="true"')
    expect(open).toMatch(/<div id="role-x" class="experience-role__body">/)
  })

  it('o corpo só anima depois de um clique, não ao trocar o details pelo botão', () => {
    expect(render(true, true)).not.toContain('data-toggled')
    expect(render(true, true, true)).toContain('data-toggled=""')
  })

  it('troca para o botão só depois da hidratação e o clique alterna o estado', () => {
    const source = readFileSync('src/experience/RoleDisclosure.tsx', 'utf8')
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toMatch(/useEffect\(\(\) => \{\s*setEnhanced\(true\)/)
  })
})

describe('estilo do cargo com JavaScript', () => {
  const css = readFileSync('src/experience/experience.css', 'utf8')

  it('o botão herda a tipografia e ocupa a linha como o summary', () => {
    const button = /\nbutton\.experience-role__summary \{([^}]*)\}/.exec(css)?.[1] ?? ''
    for (const rule of [
      'width: 100%',
      'border: 0',
      'background: none',
      'color: inherit',
      'font: inherit',
      'text-align: start',
    ])
      expect(button).toContain(rule)
    expect(/\n\.experience-role__heading \{([^}]*)\}/.exec(css)?.[1]).toContain('margin: 0')
  })

  it('o corpo oculto some mesmo com display próprio de flex ou grade', () => {
    expect(/\n\.experience-role__body\[hidden\] \{([^}]*)\}/.exec(css)?.[1]).toContain(
      'display: none',
    )
  })

  it('o sinal e a animação valem para os dois modos', () => {
    expect(css).toMatch(
      /\.experience-role__details\[open\] \.experience-role__toggle::before,\s*\.experience-role__details\[data-open\] \.experience-role__toggle::before \{/,
    )
    expect(css).toMatch(
      /\.experience-role__details\[open\] \.experience-role__body,\s*\.experience-role__details\[data-toggled\] \.experience-role__body \{\s*animation/,
    )
  })
})
