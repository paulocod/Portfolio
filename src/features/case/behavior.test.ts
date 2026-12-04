import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('CaseNav', () => {
  const source = read('src/features/case/CaseNav.tsx')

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

  it('passa ao spy o deslocamento da âncora, do scroll-padding da página mais o scroll-margin da primeira seção', () => {
    expect(source).toContain('getComputedStyle(document.documentElement).scrollPaddingTop')
    expect(source).toContain('getComputedStyle(first).scrollMarginTop')
    expect(source).toContain('activeSection(tops, window.innerHeight, atBottom, offset)')
  })

  it('lê o topo de cada parte e se a página chegou ao fim', () => {
    expect(source).toContain('getBoundingClientRect().top')
    expect(source).toContain('window.innerHeight')
    expect(source).toContain('document.documentElement.scrollHeight')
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
