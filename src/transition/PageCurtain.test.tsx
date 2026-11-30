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
  const source = readFileSync('src/transition/PageCurtain.tsx', 'utf8')

  it('é de cliente e não usa biblioteca de animação nem classes de paleta', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion/)
    expect(source).not.toMatch(/\b(?:bg|text)-(?:orange|zinc)/)
  })

  it('escuta o clique no documento, em captura, para vir antes do Link do Next', () => {
    expect(source).toMatch(/document\.addEventListener\('click',\s*\w+,\s*true\)/)
    expect(source).toMatch(/document\.removeEventListener\('click',\s*\w+,\s*true\)/)
  })

  it('começa a buscar a página junto com a cortina, em vez de esperar ela cobrir', () => {
    expect(source).toMatch(
      /begin:\s*\(\)\s*=>\s*routerRef\.current\.prefetch\(targetRef\.current\)/,
    )
  })

  it('avisa a chegada da página no commit, antes da pintura, e espera um único quadro', () => {
    expect(source).toMatch(/useLayoutEffect\(\(\)\s*=>\s*\{\s*gateRef\.current\.notify\(pathname\)/)
    expect(source).not.toMatch(/useEffect\(\(\)\s*=>\s*\{\s*gateRef\.current\.notify/)
    expect(source).toMatch(/await nextFrame\(\)\s*\n\s*\},\s*\n\s*scrollToTop/)
    expect(source.match(/nextFrame\(\)/g)).toHaveLength(1)
  })

  it('espera a primeira troca de rota a partir da rota atual, e não o destino pedido', () => {
    expect(source).toContain('gateRef.current.wait(window.location.pathname)')
  })

  it('promove a camada só enquanto anima e solta depois', () => {
    expect(source).toContain("style.willChange = 'clip-path'")
    expect(source).toContain("style.willChange = ''")
  })

  it('devolve o foco ao main do layout e volta ao topo', () => {
    expect(source).toContain("getElementById('main-content')")
    expect(source).toMatch(/focus\(\{\s*preventScroll:\s*true\s*\}\)/)
    expect(source).toContain('scrollTo(0, 0)')
  })
})
