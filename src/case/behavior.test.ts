import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('Disclosure', () => {
  const source = read('src/case/Disclosure.tsx')

  it('é um botão com aria-expanded e aria-controls que mostra ou esconde o painel', () => {
    expect(source).toContain('aria-expanded={open}')
    expect(source).toContain('aria-controls={panelId}')
    expect(source).toContain('hidden={!open}')
    expect(source).toContain('type="button"')
  })

  it('começa aberto, para o conteúdo existir sem JavaScript', () => {
    expect(source).toContain('useState(true)')
  })

  it('usa as regras puras para alternar e para abrir pelo hash, na carga e depois', () => {
    expect(source).toContain('setOpen(toggled)')
    expect(source).toContain("addEventListener('hashchange'")
    expect(source).toContain("removeEventListener('hashchange'")
    expect(source).toContain('opensForHash(window.location.hash, id)')
  })

  it('abre também ao clicar no item do índice que já está no hash, quando o hashchange não dispara', () => {
    expect(source).toContain("document.addEventListener('click', onClick)")
    expect(source).toContain("document.removeEventListener('click', onClick)")
    expect(source).toContain('closest(`a[href="#$' + '{id}"]`)')
  })

  it('o ícone é decorativo e o nome do botão é o rótulo da parte', () => {
    expect(source).toContain('aria-hidden="true"')
  })
})

describe('CaseNav', () => {
  const source = read('src/case/CaseNav.tsx')

  it('marca a parte da leitura com aria-current e limpa os ouvintes ao sair', () => {
    expect(source).toContain("aria-current={active === item.id ? 'location' : undefined}")
    expect(source).toContain('activeSection(')
    expect(source).toContain('document.documentElement.scrollHeight - BOTTOM_TOLERANCE_PX')
    expect(source).toMatch(/addEventListener\('scroll',\s*schedule,\s*\{\s*passive:\s*true\s*\}\)/)
    expect(source).toContain("removeEventListener('scroll', schedule)")
    expect(source).toContain("removeEventListener('resize', schedule)")
    expect(source).toContain('cancelAnimationFrame(frame)')
    expect(source).not.toContain('IntersectionObserver')
  })

  it('lê o topo de cada parte e se a página chegou ao fim', () => {
    expect(source).toContain('getBoundingClientRect().top')
    expect(source).toContain('window.innerHeight')
    expect(source).toContain('document.documentElement.scrollHeight')
  })
})

describe('CaseTitle', () => {
  const source = read('src/case/CaseTitle.tsx')

  it('só gira com movimento permitido, com scroll passivo e um quadro por vez', () => {
    expect(source).toContain('useReducedMotion()')
    expect(source).toContain('if (reducedMotion || !element) return')
    expect(source).toMatch(/addEventListener\('scroll',\s*schedule,\s*\{\s*passive:\s*true\s*\}\)/)
    expect(source).toContain('requestAnimationFrame(update)')
    expect(source).toContain("removeEventListener('scroll', schedule)")
    expect(source).toContain('cancelAnimationFrame(frame)')
  })

  it('grava a volta na variável do título e a zera ao sair', () => {
    expect(source).toContain("style.setProperty('--case-turn', String(")
    expect(source).toContain("style.removeProperty('--case-turn')")
    expect(source).toContain('titleTurn(')
  })
})

describe('rota', () => {
  const path = 'src/app/[locale]/projetos/[slug]/page.tsx'

  it('existe, é de servidor e dá 404 para o que não é estudo de caso', () => {
    expect(existsSync(path)).toBe(true)
    const page = read(path)
    expect(page).not.toContain("'use client'")
    expect(page.match(/if \(!isCaseSlug\(slug\)\) notFound\(\)/g)).toHaveLength(2)
    const render = page.slice(page.indexOf('export default'))
    expect(render).toContain('if (!isCaseSlug(slug)) notFound()')
    expect(page).toContain('<CasePage slug={slug} />')
    expect(page).toContain('localizedMetadata(')
    expect(page).toContain('`/projetos/${')
    expect(page).toContain("{ key: 'case', slug }")
  })
})
