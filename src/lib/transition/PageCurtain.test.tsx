import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {} }),
  usePathname: () => '/pt',
}))

const { default: PageCurtain } = await import('./PageCurtain')

describe('cortina no servidor', () => {
  const html = renderToString(<PageCurtain />)

  it('renderiza só o painel, decorativo e escondido', () => {
    expect(html).toContain('class="page-curtain"')
    expect(html).toContain('aria-hidden="true"')
  })

  it('não vem visível nem captura o ponteiro antes de uma transição', () => {
    expect(html).not.toMatch(/style=/)
  })
})

describe('módulo', () => {
  const source = readFileSync('src/lib/transition/PageCurtain.tsx', 'utf8')

  it('é de cliente e não usa biblioteca de animação nem classes de paleta', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion/)
    expect(source).not.toMatch(/\b(?:bg|text)-(?:orange|zinc)/)
  })

  it('usa o controlador e o tratamento de clique testados, sem repetir a lógica', () => {
    expect(source).toContain("from './controller'")
    expect(source).toContain('createCurtain(')
    expect(source).toContain('createClickHandler(')
    expect(source).not.toMatch(/\.animate\(/)
    expect(source).not.toContain('style.visibility')
  })

  it('escuta o clique no documento, em captura, para vir antes do Link do Next', () => {
    expect(source).toMatch(/document\.addEventListener\('click',\s*\w+,\s*true\)/)
    expect(source).toMatch(/document\.removeEventListener\('click',\s*\w+,\s*true\)/)
  })

  it('o voltar do navegador cancela a navegação pendente, e o ouvinte é removido', () => {
    expect(source).toMatch(/window\.addEventListener\('popstate',\s*\w+\)/)
    expect(source).toMatch(/window\.removeEventListener\('popstate',\s*\w+\)/)
    expect(source).toMatch(/curtain\.abort/)
  })

  it('avisa a chegada da página no commit, antes da pintura', () => {
    expect(source).toMatch(/useLayoutEffect\(\(\)\s*=>\s*\{\s*gateRef\.current\.notify\(pathname\)/)
    expect(source).not.toMatch(/useEffect\(\(\)\s*=>\s*\{\s*gateRef\.current\.notify/)
  })

  it('espera a primeira troca de rota a partir da rota atual, e não o destino pedido', () => {
    expect(source).toMatch(/pathname:\s*\(\)\s*=>\s*window\.location\.pathname/)
    expect(source).toMatch(/wait:\s*\(from\)\s*=>\s*gateRef\.current\.wait\(from\)/)
  })

  it('devolve o foco ao main do layout e volta ao topo', () => {
    expect(source).toContain("getElementById('main-content')")
    expect(source).toMatch(/focus\(\{\s*preventScroll:\s*true\s*\}\)/)
    expect(source).toContain('scrollTo(0, 0)')
  })
})
