import { describe, expect, it } from 'vitest'
import { type AnchorInfo, type ClickLike, shouldInterceptClick, transitionPath } from './intercept'

const plain: ClickLike = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
}

describe('shouldInterceptClick', () => {
  it('intercepta clique esquerdo simples', () => {
    expect(shouldInterceptClick(plain)).toBe(true)
  })

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const)('não intercepta com %s', (key) => {
    expect(shouldInterceptClick({ ...plain, [key]: true })).toBe(false)
  })

  it('não intercepta botão do meio, botão direito nem evento já tratado', () => {
    expect(shouldInterceptClick({ ...plain, button: 1 })).toBe(false)
    expect(shouldInterceptClick({ ...plain, button: 2 })).toBe(false)
    expect(shouldInterceptClick({ ...plain, defaultPrevented: true })).toBe(false)
  })
})

const here = { origin: 'https://paulocampos.dev.br', pathname: '/pt', search: '' }

const anchor = (overrides: Partial<AnchorInfo> = {}): AnchorInfo => ({
  href: 'https://paulocampos.dev.br/pt/sobre',
  target: '',
  download: false,
  transition: null,
  ...overrides,
})

describe('transitionPath', () => {
  it('devolve o caminho de um link interno para outra página', () => {
    expect(transitionPath(anchor(), here)).toBe('/pt/sobre')
  })

  it('mantém a query e o hash do destino', () => {
    expect(
      transitionPath(anchor({ href: 'https://paulocampos.dev.br/pt/journal?x=1#topo' }), here),
    ).toBe('/pt/journal?x=1#topo')
  })

  it('aceita target _self', () => {
    expect(transitionPath(anchor({ target: '_self' }), here)).toBe('/pt/sobre')
  })

  it.each(['_blank', '_top', 'janela'])('não intercepta target %s', (target) => {
    expect(transitionPath(anchor({ target }), here)).toBeNull()
  })

  it('não intercepta download', () => {
    expect(transitionPath(anchor({ download: true }), here)).toBeNull()
  })

  it('não intercepta link de outra origem', () => {
    expect(transitionPath(anchor({ href: 'https://github.com/paulocod' }), here)).toBeNull()
    expect(transitionPath(anchor({ href: 'http://paulocampos.dev.br/pt/sobre' }), here)).toBeNull()
  })

  it.each(['mailto:paulo@example.com', 'tel:+5511999999999', 'javascript:void(0)'])(
    'não intercepta %s',
    (href) => {
      expect(transitionPath(anchor({ href }), here)).toBeNull()
    },
  )

  it('não intercepta o hash da própria página, como o skip link', () => {
    expect(
      transitionPath(anchor({ href: 'https://paulocampos.dev.br/pt#main-content' }), here),
    ).toBeNull()
  })

  it('não intercepta o link para a página em que já está', () => {
    expect(transitionPath(anchor({ href: 'https://paulocampos.dev.br/pt' }), here)).toBeNull()
  })

  it('a mesma rota com outra query não é troca de página: o Next cuida', () => {
    expect(transitionPath(anchor({ href: 'https://paulocampos.dev.br/pt?aba=2' }), here)).toBeNull()
    expect(
      transitionPath(anchor({ href: 'https://paulocampos.dev.br/pt?aba=2#x' }), {
        ...here,
        search: '?aba=1',
      }),
    ).toBeNull()
  })

  it('o link marcado com data-transition=off fica de fora', () => {
    expect(transitionPath(anchor({ transition: 'off' }), here)).toBeNull()
  })

  it('href inválido não intercepta nem lança', () => {
    expect(transitionPath(anchor({ href: 'http://' }), here)).toBeNull()
    expect(transitionPath(anchor({ href: '' }), here)).toBeNull()
  })

  it.each([
    'https://paulocampos.dev.br/files/desenvolvedor.pdf',
    'https://paulocampos.dev.br/sitemap.xml',
    'https://paulocampos.dev.br/robots.txt',
    'https://paulocampos.dev.br/manifest.json',
    'https://paulocampos.dev.br/_next/static/x.js',
    'https://paulocampos.dev.br/',
    'https://paulocampos.dev.br/ptx',
    'https://paulocampos.dev.br/fr/sobre',
  ])('não intercepta %s: não é rota do app', (href) => {
    expect(transitionPath(anchor({ href }), here)).toBeNull()
  })

  it.each(['/en', '/en/journal', '/pt/', '/pt/projetos/caso-1'])(
    'intercepta a rota do app %s',
    (path) => {
      expect(
        transitionPath(anchor({ href: `https://paulocampos.dev.br${path}` }), {
          ...here,
          pathname: '/x',
        }),
      ).toBe(path)
    },
  )

  it.each([
    'https://paulocampos.dev.br//evil.com',
    'https://paulocampos.dev.br//pt/sobre',
    'https://paulocampos.dev.br///evil.com/x',
  ])('recusa o caminho com barra dupla %s, que o router leria como outro site', (href) => {
    expect(transitionPath(anchor({ href }), here)).toBeNull()
  })
})
