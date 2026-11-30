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

  it('abre sozinho quando o hash do índice aponta para ele, na carga e depois', () => {
    expect(source).toContain("addEventListener('hashchange'")
    expect(source).toContain("removeEventListener('hashchange'")
    expect(source).toContain('window.location.hash')
    expect(source).toMatch(/if \(window\.location\.hash === `#\$\{id\}`\) setOpen\(true\)/)
  })

  it('o ícone é decorativo e o nome do botão é o rótulo da parte', () => {
    expect(source).toContain('aria-hidden="true"')
  })
})

describe('CaseNav', () => {
  const source = read('src/case/CaseNav.tsx')

  it('marca a parte visível com aria-current e para de observar ao sair', () => {
    expect(source).toContain('new IntersectionObserver(')
    expect(source).toContain("aria-current={active === item.id ? 'location' : undefined}")
    expect(source).toContain('observer.disconnect()')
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
  })
})
