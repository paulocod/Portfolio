import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../../components/ui/cssRules'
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

const body = '<div id="role-x" class="experience-role__body"><p>conteúdo</p></div>'

describe('cargo sem JavaScript', () => {
  it('abre e fecha por details e summary, com o título da empresa no summary', () => {
    const html = render(false, true)
    expect(html).toMatch(
      /^<div class="experience-role__details"><details class="experience-role__disclosure" open="">/,
    )
    expect(html).toMatch(
      /<summary class="experience-role__summary"><h2 class="experience-role__company">Empresa<\/h2>/,
    )
  })
})

describe('cargo com JavaScript', () => {
  it('o corpo aberto não vira controle para o leitor de tela: o botão do título segue sendo o controle', () => {
    const html = render(true, true)
    const bodyTag = /<div id="role-x"[^>]*>/.exec(html)?.[0] ?? ''
    expect(bodyTag).toBe('<div id="role-x" class="experience-role__body">')
    expect(html).toMatch(/<button[^>]*aria-expanded="true" aria-controls="role-x"/)
  })

  it('o título é um h2 de verdade com um botão de abrir dentro, fora de qualquer summary', () => {
    const html = render(true, false)
    expect(html).not.toContain('<details')
    expect(html).not.toContain('<summary')
    expect(html).toMatch(
      /<h2 class="experience-role__heading"><button type="button" class="experience-role__summary" aria-expanded="false" aria-controls="role-x"><span class="experience-role__company">Empresa<\/span>/,
    )
  })

  it('só o cabeçalho muda: o corpo é o mesmo nó, último filho, nos dois modos', () => {
    for (const html of [render(false, true), render(true, true), render(true, false)])
      expect(html.endsWith(`${body}</div>`)).toBe(true)
  })

  it('aberto, marca o estado; a animação só vale depois de um clique', () => {
    const open = render(true, true)
    expect(open).toMatch(/^<div class="experience-role__details" data-open="">/)
    expect(open).toContain('aria-expanded="true"')
    expect(open).not.toContain('data-toggled')
    expect(render(true, true, true)).toContain('data-toggled=""')
  })
})

describe('troca para o botão depois da hidratação', () => {
  const source = readFileSync('src/features/experience/RoleDisclosure.tsx', 'utf8')

  it('é cliente e parte do estado que o details tem na hora, não só da prop', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('setExpanded(details.current?.open ?? open)')
    expect(source).toContain('setEnhanced(true)')
  })

  it('se o foco estava no summary, volta para o botão', () => {
    expect(source).toContain('document.activeElement === summary.current')
    expect(source).toContain('button.current?.focus()')
  })

  it('aberto, o clique no corpo fecha o cargo, pela regra que poupa links, botões e seleção', () => {
    expect(source).toMatch(/import \{ createBodyClickCloser[^}]*\} from '\.\/bodyClick'/)
    expect(source).toContain("readSelection: () => window.getSelection()?.toString() ?? ''")
    expect(source).toContain("node.addEventListener('click', close)")
    expect(source).toContain("node.removeEventListener('click', close)")
    expect(source).toMatch(/if \(!enhanced \|\| !expanded \|\| !node\) return/)
  })

  it('o fechamento é adiado, o duplo clique cancela e o cleanup limpa o timer', () => {
    expect(source).toContain('closer.click({ detail: event.detail, target })')
    expect(source).toContain("node.addEventListener('dblclick', closer.cancel)")
    expect(source).toContain("node.removeEventListener('dblclick', closer.cancel)")
    expect(source).toMatch(/return \(\) => \{\s*closer\.cancel\(\)/)
  })

  it('fechado pelo corpo, traz o cabeçalho de volta se ele ficou acima da tela, sem animar', () => {
    expect(source).toContain('revealHeader.current = true')
    expect(source).toContain('headerAboveViewport(header.getBoundingClientRect())')
    expect(source).toContain("header.scrollIntoView({ block: 'nearest', behavior: 'auto' })")
  })

  it('fechado, o corpo fica oculto até ser achado pela busca da página, que abre o cargo', () => {
    expect(source).toContain("'onbeforematch' in node ? 'until-found' : ''")
    expect(source).toContain("node.addEventListener('beforematch', reveal)")
    expect(source).toContain("node.removeEventListener('beforematch', reveal)")
  })
})

describe('estilo do cargo', () => {
  const css = readFileSync('src/features/experience/experience.css', 'utf8')
  const rule = cssBody('src/features/experience/experience.css')

  it('o botão herda a tipografia e ocupa a linha como o summary', () => {
    const button = rule('button.experience-role__summary')
    for (const item of [
      'width: 100%',
      'border: 0',
      'background: none',
      'color: inherit',
      'font: inherit',
      'text-align: start',
    ])
      expect(button).toContain(item)
    expect(rule('.experience-role__heading')).toContain('margin: 0')
  })

  it('o clique do mouse no botão não desenha o anel; o teclado desenha', () => {
    expect(rule('button.experience-role__summary:focus:not(:focus-visible)')).toContain(
      'outline: none',
    )
  })

  it('sem JavaScript o corpo some com o details fechado', () => {
    expect(rule('.experience-role__disclosure:not([open]) + .experience-role__body')).toContain(
      'display: none',
    )
  })

  it('oculto sem busca some; oculto até achar fica sem altura', () => {
    expect(rule('.experience-role__body[hidden]:not([hidden="until-found"])')).toContain(
      'display: none',
    )
    expect(rule('.experience-role__body[hidden="until-found"]')).toContain('padding-block: 0')
  })

  it('o sinal e a animação valem para os dois modos', () => {
    expect(css).toMatch(
      /\.experience-role__disclosure\[open\] \.experience-role__toggle::before,\s*\.experience-role__details\[data-open\] \.experience-role__toggle::before \{/,
    )
    expect(css).toMatch(
      /\.experience-role__disclosure\[open\] \+ \.experience-role__body,\s*\.experience-role__details\[data-toggled\]\[data-open\] \.experience-role__body \{\s*animation/,
    )
  })
})
