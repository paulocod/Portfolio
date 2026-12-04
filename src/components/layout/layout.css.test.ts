import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../../styles/contrast'
import { readTokens } from '../../styles/parseTokens'

const css = readFileSync('src/components/layout/layout.css', 'utf8')

const bodiesOf = (selector: string): string =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, rawSelector]) => rawSelector.replace(/\s+/g, ' ').trim() === selector)
    .map(([, , body]) => body)
    .join('\n')

const rulesAt = (selector: string, width: number): string[] => {
  const rules: { min: number; body: string }[] = []
  for (const [, rawSelector, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    if (rawSelector.replace(/\s+/g, ' ').trim() !== selector) continue
    const before = css.slice(0, css.indexOf(`${rawSelector}{${body}}`))
    const medias = [...before.matchAll(/@media \(min-width:\s*(\d+)px\)\s*\{/g)]
    const last = medias.at(-1)
    const opened = last ? before.slice((last.index ?? 0) + last[0].length) : ''
    const nested = last && (opened.match(/\{/g)?.length ?? 0) === (opened.match(/\}/g)?.length ?? 0)
    rules.push({ min: nested && last ? Number(last[1]) : 0, body })
  }
  return rules
    .filter((rule) => rule.min <= width)
    .sort((x, y) => x.min - y.min)
    .map((rule) => rule.body)
}

const cascade = (selector: string, property: string, width: number): string | undefined => {
  let value: string | undefined
  for (const body of rulesAt(selector, width)) {
    const found = new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`).exec(body)
    if (found) value = found[1].trim()
  }
  return value
}

const mediaBlocks = (): { query: string; text: string }[] => {
  const blocks: { query: string; text: string }[] = []
  for (const match of css.matchAll(/@media ([^{]+)\{/g)) {
    const start = match.index ?? 0
    let depth = 0
    for (let index = css.indexOf('{', start); index < css.length; index += 1) {
      if (css[index] === '{') depth += 1
      if (css[index] === '}') depth -= 1
      if (depth === 0) {
        blocks.push({ query: match[1].trim(), text: css.slice(start, index + 1) })
        break
      }
    }
  }
  return blocks
}

const rulesIn = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

const inMedia = (query: string, selector: string): string =>
  mediaBlocks()
    .filter((block) => block.query === query)
    .map((block) => rulesIn(block.text.slice(block.text.indexOf('{') + 1), selector))
    .join('\n')

const withoutMedia = (): string => {
  let result = css
  for (const block of mediaBlocks()) result = result.replace(block.text, '')
  return result
}

const baseOf = (selector: string): string => rulesIn(withoutMedia(), selector)

const COARSE = '(pointer: coarse)'

const FOOTER_WIDE = '(min-width: 1024px)'

describe('container e grade', () => {
  it('o conteúdo tem no máximo 1280 px e fica centralizado', () => {
    const body = bodiesOf('.page-container')
    expect(body).toContain('1280px')
    expect(body).toMatch(/margin-inline:\s*auto/)
  })

  it.each([
    [0, '16px', '16px', 4],
    [768, '32px', '24px', 8],
    [1024, '48px', '24px', 12],
    [1440, '80px', '24px', 12],
  ])('a partir de %s px: margem %s, gutter %s e %s colunas', (width, margin, gutter, columns) => {
    const margins = cascade(':root', '--page-margin', width)
    const gutters = cascade(':root', '--grid-gutter', width)
    const grid = cascade('.grid-12', 'grid-template-columns', width)
    const gap = cascade('.grid-12', 'column-gap', width)
    expect(margins).toBe(margin)
    expect(gutters).toBe(gutter)
    expect(grid).toBe(`repeat(${columns}, minmax(0, 1fr))`)
    expect(gap).toBe(gutter)
  })

  it('só consulta os breakpoints definidos nos tokens', () => {
    const { base } = readTokens()
    const allowed = new Set(
      ['bp-tablet', 'bp-laptop', 'bp-desktop'].map((name) => Number.parseInt(base[name], 10)),
    )
    const used = [...css.matchAll(/\(min-width:\s*(\d+)px\)/g)].map((match) => Number(match[1]))
    expect(used.length).toBeGreaterThan(0)
    for (const width of used) expect(allowed.has(width), `${width}px`).toBe(true)
  })
})

describe('nomes de classe', () => {
  it('não reaproveita o nome container, que é utilidade do Tailwind e define o próprio max-width', () => {
    expect(css).not.toMatch(/\.container(?![-\w])/)
  })
})

describe('espaço antes dos ícones de seta', () => {
  it.each(['.site-cta', '.site-footer__link'])(
    '%s separa o texto da seta com gap, porque o espaço final de um item flex colapsa',
    (selector) => {
      expect(bodiesOf(selector)).toMatch(/\bgap:/)
    },
  )
})

describe('fonte do corpo', () => {
  it.each(['.site-header', '.site-footer'])(
    '%s usa a fonte de corpo dos tokens, e não a do site antigo',
    (selector) => {
      expect(bodiesOf(selector)).toContain('font-family: var(--font-body)')
    },
  )
})

describe('alvos de toque', () => {
  it('.site-skip-link tem 44 px sempre', () => {
    expect(bodiesOf('.site-skip-link')).toMatch(/min-height:\s*44px/)
  })

  it.each([
    '.site-logo',
    '.site-nav__link',
    '.site-cta',
    '.lang-switch__link',
    '.site-footer__link',
  ])('%s tem 44 px em tela de toque', (selector) => {
    expect(inMedia(COARSE, selector)).toMatch(/min-height:\s*44px/)
  })
})

describe('cabeçalho nas medidas do artboard Navbar', () => {
  it('é uma barra só, de 70 px com a borda de 2 px em --divider, sem a faixa de cima', () => {
    expect(baseOf('.site-header')).toContain('border-bottom: var(--bw) solid var(--divider)')
    expect(baseOf('.site-header__bar')).toMatch(/min-height:\s*68px/)
    expect(css).not.toContain('.site-header__top')
  })

  it('o logo tem a bolinha de 16 px e o nome em 22 px, bold e maiúsculo', () => {
    const logo = baseOf('.site-logo')
    expect(logo).toContain('font-size: 1.375rem')
    expect(logo).toContain('font-weight: 700')
    expect(logo).toContain('text-transform: uppercase')
    expect(logo).toContain('gap: var(--space-2)')
    const mark = baseOf('.site-logo__mark')
    expect(mark).toMatch(/width:\s*16px/)
    expect(mark).toMatch(/height:\s*16px/)
  })

  it('os links são mono 12 px maiúsculos com o espaçamento de label, na cor do texto', () => {
    const link = baseOf('.site-nav__link')
    expect(link).toContain('font-family: var(--font-mono)')
    expect(link).toContain('font-size: 0.75rem')
    expect(link).toContain('letter-spacing: var(--ls-label)')
    expect(link).toContain('color: var(--text)')
    expect(link).not.toMatch(/border|min-height:\s*44px/)
  })

  it('o item ativo fica laranja, sem borda nem sublinhado de texto no próprio link', () => {
    const active = bodiesOf('.site-nav__link[aria-current="page"]')
    expect(active).toContain('color: var(--accent-text)')
    expect(active).not.toMatch(/border|text-decoration:\s*underline/)
    expect(css).not.toContain('.site-nav__number')
  })

  it('o item ativo ganha uma linha laranja de --bw embaixo, num pseudo-elemento fora do fluxo', () => {
    expect(baseOf('.site-nav__link')).toMatch(/position:\s*relative/)
    const line = bodiesOf('.site-nav__link[aria-current="page"]::after')
    expect(line).toMatch(/content:\s*""/)
    expect(line).toMatch(/position:\s*absolute/)
    expect(line).toMatch(/inset-inline:\s*0/)
    expect(line).not.toMatch(/top:\s*100%/)
    expect(line).toMatch(/top:\s*calc\(50% \+ 0\.5lh\)/)
    expect(line).toMatch(/height:\s*var\(--bw\)/)
    expect(line).toMatch(/background:\s*var\(--accent\)/)
    expect(line).not.toMatch(/transition|animation/)
    expect(bodiesOf('.site-nav__link::after')).toBe('')
  })

  it('a linha fica na base do texto centrado, à mesma distância com mouse e com o alvo de 44 px do toque', () => {
    const link = baseOf('.site-nav__link')
    expect(link).toMatch(/display:\s*inline-flex/)
    expect(link).toMatch(/align-items:\s*center/)
    expect(link).not.toMatch(/padding/)
    expect(inMedia(COARSE, '.site-nav__link')).toMatch(/min-height:\s*44px/)
    expect(inMedia(COARSE, '.site-nav__link[aria-current="page"]::after')).toBe('')
  })

  it('a linha do item ativo tem contraste de pelo menos 3:1 contra o fundo nos dois temas', () => {
    const { dark, light } = readTokens()
    for (const theme of [dark, light]) {
      expect(contrastRatio(theme.accent, theme.bg)).toBeGreaterThanOrEqual(3)
    }
  })

  it('o idioma são dois textos: o atual laranja e bold, o outro em --text-2', () => {
    expect(baseOf('.lang-switch__link')).toContain('color: var(--text-2)')
    const current = bodiesOf('.lang-switch__link[aria-current="true"]')
    expect(current).toContain('color: var(--accent-text)')
    expect(current).toContain('font-weight: 700')
    expect(baseOf('.lang-switch')).toContain('border: 0')
  })

  it('o CTA é chapado: laranja, texto --on-accent, bold, sem sombra nem borda', () => {
    const cta = baseOf('.site-cta')
    expect(cta).toContain('background: var(--accent)')
    expect(cta).toContain('color: var(--on-accent)')
    expect(cta).toContain('font-weight: 700')
    expect(cta).toContain('padding: var(--space-2) var(--space-3)')
    expect(cta).not.toMatch(/box-shadow|border:|transition/)
    expect(css).not.toContain('.site-cta:hover')
  })

  it('na página atual o CTA ganha sublinhado em token, sem mudar cor, fundo nem tamanho', () => {
    const current = bodiesOf('.site-cta[aria-current="page"]')
    expect(current).toMatch(/text-decoration:\s*underline/)
    expect(current).toMatch(/text-underline-offset:\s*var\(--space-1\)/)
    expect(current).toMatch(/text-decoration-thickness:\s*var\(--bw\)/)
    expect(current).not.toMatch(
      /(?:^|[;\s])(?:color|background|padding|margin|border|width|min-height|height|font-size|font-weight):/,
    )
  })

  it('o espaço entre os itens do nav sobe para o do artboard só a partir de 1440 px', () => {
    expect(baseOf('.site-nav')).toContain('gap: var(--space-3)')
    expect(inMedia('(min-width: 1440px)', '.site-nav')).toContain('gap: var(--space-5)')
  })
})

const LOOSE_SPACING =
  /(?<![\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?\s*:[^;{}]*(?<![\d.])(?:(?:6|10|12|14|18|20|22)px|(?:0?\.(?:375|625|75|875)|1\.(?:125|25|375))rem)\b/

const SHELL = [
  '.site-header',
  '.site-logo',
  '.site-nav',
  '.site-cta',
  '.lang-switch',
  '.site-footer',
  '.scroll-top',
]

describe('espaçamento do cabeçalho, do rodapé e do botão de topo', () => {
  const rules = [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].filter(([, raw]) =>
    raw.split(',').some((part) => SHELL.some((prefix) => part.trim().startsWith(prefix))),
  )

  it('as regras dessas peças existem', () => {
    expect(rules.length).toBeGreaterThan(0)
  })

  it.each(SHELL)('%s só usa a escala --space-*', (prefix) => {
    const loose = rules
      .filter(([raw]) => raw.split(',').some((part) => part.trim().startsWith(prefix)))
      .filter(([, , body]) => LOOSE_SPACING.test(body))
      .map(([raw]) => raw.trim())
    expect(loose).toEqual([])
  })
})

describe('rodapé nas medidas dos artboards Footer e FooterM', () => {
  const MOBILE = '(max-width: 1023.98px)'

  it('não tem margem em cima: o espaço entre a página e o rodapé é da página', () => {
    expect(baseOf('.site-footer')).not.toContain('margin-top')
  })

  it('a faixa dupla tem 6 px, com as bordas de 2 px em --border', () => {
    const rule = baseOf('.site-footer__rule')
    expect(rule).toMatch(/height:\s*6px/)
    expect(rule).toContain('border-block: var(--bw) solid var(--border)')
  })

  it('no desktop são quatro colunas de 1,2 / 1 / 1 / 1, com 48 em cima e 32 embaixo', () => {
    const body = inMedia(FOOTER_WIDE, '.site-footer__main')
    expect(body).toContain('grid-template-columns: minmax(0, 1.2fr) repeat(3, minmax(0, 1fr))')
    expect(body).toContain('column-gap: var(--space-5)')
    expect(body).toContain('padding-block: var(--space-6) var(--space-5)')
  })

  it('no mobile a marca e o sol ocupam a largura e as duas colunas de links ficam lado a lado', () => {
    const base = baseOf('.site-footer__main')
    expect(base).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(base).toContain('gap: var(--space-4)')
    expect(base).toContain('padding-block: var(--space-5) var(--space-4)')
    for (const selector of ['.site-footer__brand', '.site-footer__mark'])
      expect(inMedia(MOBILE, selector), selector).toContain('grid-column: 1 / -1')
    expect(inMedia(MOBILE, '.site-footer__mark')).toContain('justify-content: space-between')
    expect(inMedia(MOBILE, '.site-footer__mark')).toContain('align-items: flex-end')
  })

  it('a marca tem 26 px com a bolinha de 20 px, e o texto 14 px com 1,5 de entrelinha', () => {
    expect(baseOf('.site-footer__name')).toContain('font-size: 1.625rem')
    const dot = baseOf('.site-footer__dot')
    expect(dot).toMatch(/width:\s*20px/)
    expect(dot).toContain('background: var(--accent)')
    const tagline = baseOf('.site-footer__tagline')
    expect(tagline).toContain('font-size: var(--fs-sm)')
    expect(tagline).toContain('line-height: 1.5')
    expect(baseOf('.site-footer__list')).toContain('gap: var(--space-2)')
  })

  it('os títulos e a ficha têm 11 px e os links 14 px em mono, sem altura mínima de 44 com ponteiro fino', () => {
    expect(baseOf('.site-footer__heading')).toContain('font-size: var(--fs-caption)')
    expect(baseOf('.site-footer__heading')).toContain('color: var(--accent-text)')
    expect(baseOf('.site-footer__meta')).toContain('font-size: var(--fs-caption)')
    const link = baseOf('.site-footer__link')
    expect(link).toContain('font-size: var(--fs-sm)')
    expect(link).toContain('font-family: var(--font-mono)')
    expect(link).not.toMatch(/min-height:\s*44px/)
  })

  it('o japonês tem 36 px no desktop e 30 px no mobile, e o sol 120 e 96 px', () => {
    expect(baseOf('.site-footer__jp')).not.toContain('font-family')
    expect(baseOf('.site-footer__jp')).toContain('writing-mode: vertical-rl')
    expect(baseOf('.site-footer__jp')).toContain('font-size: 2.25rem')
    expect(inMedia(MOBILE, '.site-footer__jp')).toContain('font-size: 1.875rem')
    expect(baseOf('.site-footer__sun')).toMatch(/width:\s*120px/)
    expect(inMedia(MOBILE, '.site-footer__sun')).toMatch(/width:\s*96px/)
  })

  it('a faixa final vai de uma borda a outra, com 56 px e o texto no contêiner', () => {
    const bar = baseOf('.site-footer__bottom')
    expect(bar).toContain('border-top: 1px solid var(--divider)')
    const inner = baseOf('.site-footer__bottom-inner')
    expect(inner).toMatch(/min-height:\s*56px/)
    expect(inner).toContain('justify-content: space-between')
  })

  it('a faixa final tem 11 px em mono, maiúsculas e o espaçamento de botão, em --text-2', () => {
    const inner = baseOf('.site-footer__bottom-inner')
    expect(inner).toContain('font-size: var(--fs-caption)')
    expect(inner).toContain('letter-spacing: var(--ls-button)')
    expect(inner).toContain('text-transform: uppercase')
    expect(inner).toContain('color: var(--text-2)')
  })

  it('no mobile a faixa final empilha as três linhas, inclusive a do tema', () => {
    const inner = inMedia(MOBILE, '.site-footer__bottom-inner')
    expect(inner).toContain('flex-direction: column')
    expect(inner).toContain('align-items: flex-start')
    expect(css).not.toContain('.site-footer__note')
  })
})

describe('skip link', () => {
  it('fica fora da tela até receber foco, e aparece com o foco', () => {
    expect(bodiesOf('.site-skip-link')).toMatch(/transform:\s*translateY\(-\d+%\)/)
    expect(bodiesOf('.site-skip-link:focus')).toMatch(/transform:\s*translateY\(0\)/)
  })

  it('tem foco visível com a cor do token', () => {
    expect(bodiesOf('.site-skip-link:focus')).toContain('var(--focus)')
  })
})

describe('estados', () => {
  it('o link ativo do menu e o idioma ativo têm estilo próprio', () => {
    expect(css).toMatch(/\.site-nav__link\[aria-current=["']page["']\]/)
    expect(css).toMatch(/\.lang-switch__link\[aria-current=["']true["']\]/)
  })

  it('todo elemento interativo tem foco visível com o token de foco', () => {
    expect(css).toMatch(/:focus-visible[^{]*\{[^}]*var\(--focus\)/)
  })

  it('desliga movimento com prefers-reduced-motion', () => {
    expect(css).toContain('prefers-reduced-motion: reduce')
  })
})

describe('só tokens', () => {
  it('não há cor literal nem família de fonte literal', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    expect(css).not.toMatch(/font-family\s*:(?!\s*var\()/)
  })
})

describe('botão de voltar ao topo, do artboard Fab', () => {
  const body = bodiesOf('.scroll-top')
  const button = bodiesOf('.scroll-top__button')

  it('é laranja, com borda de 2 px na cor da página e sombra dura de 4 px na cor do texto', () => {
    expect(button).toContain('background: var(--accent)')
    expect(button).toContain('color: var(--on-accent)')
    expect(button).toContain('border: var(--bw) solid var(--bg)')
    expect(button).toContain('box-shadow: 4px 4px 0 var(--text)')
    expect(button).toContain('font-family: var(--font-mono)')
  })

  it('no hover sobe 2 px na diagonal e a sombra vai a 6 px, só com mouse', () => {
    const hover = inMedia('(hover: hover)', '.scroll-top__button:hover')
    expect(hover).toContain('transform: translate(-2px, -2px)')
    expect(hover).toContain('box-shadow: 6px 6px 0 var(--text)')
  })

  it('tem 44 px e fica fixo a 24 px do canto, 16 px no mobile', () => {
    expect(button).toMatch(/min-width:\s*44px/)
    expect(button).toMatch(/min-height:\s*44px/)
    expect(body).toContain('position: fixed')
    expect(body).toContain('right: var(--space-4)')
    expect(body).toContain('bottom: var(--space-4)')
    const mobile = inMedia('(max-width: 767.98px)', '.scroll-top')
    expect(mobile).toContain('right: var(--space-3)')
    expect(mobile).toContain('bottom: var(--space-3)')
  })

  it('escondido não é focável nem clicável', () => {
    const hidden = bodiesOf('.scroll-top[data-visible="false"]')
    expect(hidden).toContain('visibility: hidden')
    expect(hidden).toContain('opacity: 0')
    expect(hidden).toContain('pointer-events: none')
  })

  it('a faixa final do rodapé reserva espaço para o botão no canto', () => {
    const inner = bodiesOf('.site-footer__bottom-inner')
    const reserved = /padding-inline-end:\s*(\d+)px/.exec(inner)
    expect(Number(reserved?.[1])).toBeGreaterThanOrEqual(44 + 16)
  })

  it('tem foco visível pelo token', () => {
    expect(bodiesOf('.scroll-top__button:focus-visible')).toContain('3px solid var(--focus)')
  })

  it('com movimento reduzido, pelo sistema ou pela pausa, não anima nem se desloca', () => {
    const reduced = inMedia('(prefers-reduced-motion: reduce)', '.scroll-top__button')
    expect(reduced).toContain('transition: none')
    expect(inMedia('(prefers-reduced-motion: reduce)', '.scroll-top__button:hover')).toContain(
      'transform: none',
    )
    expect(bodiesOf('html[data-motion="reduced"] .scroll-top__button:hover')).toContain(
      'transform: none',
    )
  })
})

describe('cursor', () => {
  const ring = bodiesOf('.cursor')
  const size = (selector: string) => {
    const body = bodiesOf(selector)
    return [/width:\s*(\d+)px/.exec(body)?.[1], /height:\s*(\d+)px/.exec(body)?.[1]]
  }

  it('o anel é de 24 px, o link cresce 1,5 vez e o view vira 64 px', () => {
    expect(size('.cursor')).toEqual(['24', '24'])
    expect(size('.cursor[data-mode="link"]')).toEqual(['36', '36'])
    expect(size('.cursor[data-mode="view"]')).toEqual(['64', '64'])
  })

  it('segue o ponteiro com atraso de 120 ms e ease-out', () => {
    expect(ring).toMatch(/transform\s+120ms ease-out/)
  })

  it('não captura o ponteiro e fica acima de tudo, inclusive do botão de subir', () => {
    expect(ring).toContain('pointer-events: none')
    const z = Number(/z-index:\s*(\d+)/.exec(ring)?.[1])
    const top = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.scroll-top'))?.[1])
    expect(z).toBeGreaterThan(top)
  })

  it('usa só tokens: anel na cor do texto e disco accent com rótulo on-accent', () => {
    expect(ring).toContain('border: 2px solid var(--text)')
    const view = bodiesOf('.cursor[data-mode="view"]')
    expect(view).toContain('background: var(--accent)')
    expect(bodiesOf('.cursor__label')).toContain('color: var(--on-accent)')
  })

  it('escondido até o primeiro movimento', () => {
    expect(bodiesOf('.cursor[data-visible="false"]')).toContain('opacity: 0')
  })

  it('o rótulo só aparece no modo view', () => {
    expect(bodiesOf('.cursor__label')).toContain('opacity: 0')
    expect(bodiesOf('.cursor[data-mode="view"] .cursor__label')).toContain('opacity: 1')
  })
})

describe('cortina de página', () => {
  const curtain = bodiesOf('.page-curtain')

  it('cobre a tela inteira com o laranja do token, acima do conteúdo e abaixo do cursor', () => {
    expect(curtain).toContain('position: fixed')
    expect(curtain).toContain('inset: 0')
    expect(curtain).toContain('background: var(--accent)')
    const z = Number(/z-index:\s*(\d+)/.exec(curtain)?.[1])
    const scrollTop = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.scroll-top'))?.[1])
    const cursor = Number(/z-index:\s*(\d+)/.exec(bodiesOf('.cursor'))?.[1])
    expect(z).toBeGreaterThan(scrollTop)
    expect(z).toBeLessThan(cursor)
  })

  it('começa escondida e sem capturar o ponteiro', () => {
    expect(curtain).toContain('visibility: hidden')
    expect(curtain).toContain('pointer-events: none')
  })
})

describe('fonte do corpo da página', () => {
  it('o texto sem família própria usa a fonte do corpo do design, não uma herdada do html', () => {
    expect(baseOf('body')).toContain('font-family: var(--font-body)')
  })
})

describe('cores do corpo da página seguem o tema', () => {
  const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
  const globals = readFileSync('src/app/[locale]/globals.css', 'utf8')

  const globalRule = (selector: string): string =>
    [...globals.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([raw]) => raw.replace(/\s+/g, ' ').trim().startsWith(selector))
      .map(([, , body]) => body)
      .join('\n')

  it('o body pinta fundo e texto com os tokens do tema', () => {
    expect(baseOf('body')).toContain('background: var(--bg)')
    expect(baseOf('body')).toContain('color: var(--text)')
  })

  it('o layout raiz não fixa cor no body', () => {
    const body = /<body([^>]*)>/.exec(layout)?.[1] ?? ''
    expect(body).not.toMatch(/\b(?:bg|text)-/)
  })

  it('a barra de rolagem usa a cor de borda do tema', () => {
    const thumb = globalRule('body::-webkit-scrollbar-thumb')
    expect(thumb).toContain('background: var(--border)')
  })

  it('o contorno de foco global de botão e link usa o token de foco', () => {
    const focus = globalRule('button:focus, a:focus')
    expect(focus).toContain('outline: 2px solid var(--focus)')
  })
})

describe('layout: robustez a texto maior e a telas estreitas', () => {
  it('a barra do topo cresce em vez de estourar quando falta espaço', () => {
    const bar = bodiesOf('.site-header__bar')
    expect(bar).toMatch(/min-height:\s*68px/)
    expect(bar).toMatch(/flex-wrap:\s*wrap/)
    expect(bar).not.toMatch(/(^|[;\s])height:/)
  })

  it('o e-mail do rodapé quebra dentro da coluna em telas estreitas', () => {
    expect(bodiesOf('.site-footer__link')).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it('o endereço do e-mail quebra de preferência no @ e só usa a quebra em qualquer ponto como reserva', () => {
    const address = bodiesOf('.site-footer__address')
    expect(address).toMatch(/min-width:\s*0/)
    expect(address).not.toMatch(/white-space:\s*nowrap/)
    expect(address).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it('o link ativo da navegação tem uma marca além da cor', () => {
    expect(bodiesOf('.site-nav__link[aria-current="page"]')).toMatch(/font-weight:\s*700/)
  })
})

describe('texto ampliado não abre rolagem horizontal', () => {
  it('palavra mais larga que a coluna quebra sem baixar a largura mínima dos itens curtos', () => {
    expect(baseOf('body')).toContain('overflow-wrap: break-word')
    expect(baseOf('body')).not.toContain('overflow-wrap: anywhere')
  })

  it('o seletor de idioma nunca quebra PT e EN em duas linhas', () => {
    expect(baseOf('.lang-switch__link')).toContain('white-space: nowrap')
  })
})

describe('globals.css sem regra legada', () => {
  const globals = readFileSync('src/app/[locale]/globals.css', 'utf8')

  it('não define classes que nenhum componente usa', () => {
    for (const selector of ['.skip-link', '.navbar-button', '.text-zinc-300'])
      expect(globals).not.toContain(selector)
  })

  it('não tem cor literal', () => {
    expect(globals).not.toMatch(/#[0-9a-f]{3,8}\b|\bwhite\b/i)
  })
})

describe('cortina da troca de página com as animações desligadas', () => {
  it('não aparece com data-motion="reduced"', () => {
    expect(bodiesOf('html[data-motion="reduced"] .page-curtain')).toMatch(/display:\s*none/)
  })

  it('não aparece com prefers-reduced-motion: reduce', () => {
    const block = mediaBlocks().find((media) => media.query === '(prefers-reduced-motion: reduce)')
    expect(rulesIn(block?.text ?? '', '.page-curtain')).toMatch(/display:\s*none/)
  })
})
