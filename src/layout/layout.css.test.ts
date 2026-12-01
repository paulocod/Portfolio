import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readTokens } from '../styles/parseTokens'

const css = readFileSync('src/layout/layout.css', 'utf8')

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

const FOOTER_TABLET = '(min-width: 768px)'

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
  it.each(['.site-cta', '.site-skip-link'])('%s tem 44 px sempre', (selector) => {
    expect(bodiesOf(selector)).toMatch(/min-height:\s*44px/)
  })

  it.each(['.site-logo', '.site-nav__link', '.lang-switch__link', '.site-footer__link'])(
    '%s tem 44 px em tela de toque',
    (selector) => {
      expect(inMedia(COARSE, selector)).toMatch(/min-height:\s*44px/)
    },
  )

  it('a barra superior sobe de 40 para 48 px em tela de toque', () => {
    expect(inMedia(COARSE, '.site-header__top-inner')).toMatch(/min-height:\s*48px/)
  })
})

describe('cabeçalho nas medidas do design, com ponteiro fino', () => {
  it('a barra superior tem 40 px e texto de 11 px', () => {
    const body = baseOf('.site-header__top-inner')
    expect(body).toMatch(/min-height:\s*39px/)
    expect(body).toContain('font-size: var(--fs-caption)')
  })

  it('a barra principal tem 72 px com a borda de 2 px do cabeçalho', () => {
    expect(baseOf('.site-header__bar')).toMatch(/min-height:\s*70px/)
  })

  it('o logo tem 20 px e a bolinha fica a um passo da escala do texto', () => {
    expect(baseOf('.site-logo')).toContain('font-size: 1.25rem')
    expect(baseOf('.site-logo')).toContain('gap: var(--space-3)')
    expect(baseOf('.site-logo')).not.toMatch(/min-height:\s*44px/)
  })

  it('os links do menu têm um passo da escala em cima e embaixo, sem altura mínima de 44', () => {
    const body = baseOf('.site-nav__link')
    expect(body).toMatch(/padding:\s*var\(--space-2\) 0/)
    expect(body).not.toMatch(/min-height:\s*44px/)
  })

  it('o número fica separado do rótulo por um passo da escala, porque o espaço do texto colapsa no flex', () => {
    expect(baseOf('.site-nav__number')).not.toMatch(/margin/)
    expect(baseOf('.site-nav__link')).toContain('gap: var(--space-2)')
  })

  it('o seletor de idioma tem respiro da escala em cada link', () => {
    const body = baseOf('.lang-switch__link')
    expect(body).toMatch(/padding:\s*var\(--space-1\) var\(--space-2\)/)
    expect(body).not.toMatch(/min-height:\s*44px/)
  })

  it('o botão de aviso do CTA usa a borda escura da marca, também no tema claro', () => {
    expect(baseOf('.site-cta')).toMatch(/border:\s*var\(--bw\) solid var\(--on-accent\)/)
    expect(baseOf('.site-cta')).toMatch(/padding-inline:\s*var\(--space-4\)/)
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

describe('rodapé nas medidas do design', () => {
  it('não tem margem em cima: o espaço entre a página e o rodapé é da página', () => {
    expect(baseOf('.site-footer')).not.toContain('margin-top')
  })

  it('a faixa dupla de 6 px continua separando o rodapé', () => {
    expect(baseOf('.site-footer__rule')).toMatch(/height:\s*6px/)
  })

  it('no desktop são quatro colunas de 1,2 / 1 / 1 / 1 com intervalo e topo da escala', () => {
    const body = inMedia(FOOTER_WIDE, '.site-footer__main')
    expect(body).toContain('grid-template-columns: minmax(0, 1.2fr) repeat(3, minmax(0, 1fr))')
    expect(body).toContain('column-gap: var(--space-5)')
    expect(body).toContain('padding-top: var(--space-6)')
    expect(body).toMatch(/min-height:\s*298px/)
  })

  it('no tablet são duas colunas', () => {
    expect(inMedia(FOOTER_TABLET, '.site-footer__main')).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
  })

  it('no mobile tudo fica empilhado, numa coluna só', () => {
    const body = baseOf('.site-footer__main')
    expect(body).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(body).toContain('gap: var(--space-5)')
    expect(css).not.toMatch(/grid-column:\s*1 \/ -1/)
  })

  it('no mobile a tagline, a ficha, o japonês e o sol continuam, só empilhados', () => {
    for (const selector of ['.site-footer__tagline', '.site-footer__meta', '.site-footer__mark']) {
      expect(baseOf(selector), selector).not.toContain('display: none')
      expect(inMedia(FOOTER_TABLET, selector).trim(), selector).toBe('')
    }
    expect(baseOf('.site-footer__mark')).toContain('display: flex')
  })

  it('a marca tem 24 px, o texto 14 px com 1,5 de entrelinha e as colunas têm um passo da escala entre os links', () => {
    expect(baseOf('.site-footer__name')).toContain('font-size: 1.5rem')
    const tagline = baseOf('.site-footer__tagline')
    expect(tagline).toContain('font-size: var(--fs-sm)')
    expect(tagline).toContain('line-height: 1.5')
    expect(baseOf('.site-footer__list')).toContain('gap: var(--space-2)')
  })

  it('os títulos e a ficha têm 11 px e os links 13 px, sem altura mínima de 44', () => {
    expect(baseOf('.site-footer__heading')).toContain('font-size: var(--fs-caption)')
    expect(baseOf('.site-footer__meta')).toContain('font-size: var(--fs-caption)')
    const link = baseOf('.site-footer__link')
    expect(link).toContain('font-size: 0.8125rem')
    expect(link).not.toMatch(/min-height:\s*44px/)
  })

  it('o japonês não fixa família: a fonte vem da regra de :lang(ja) do site', () => {
    expect(baseOf('.site-footer__jp')).not.toContain('font-family')
    expect(baseOf('.site-footer__jp')).toContain('writing-mode: vertical-rl')
  })

  it('a faixa final vai de uma borda a outra e o conteúdo fica no contêiner', () => {
    const bar = baseOf('.site-footer__bottom')
    expect(bar).toContain('border-top: 1px solid var(--divider)')
    expect(bar).not.toContain('min-height')
    const inner = baseOf('.site-footer__bottom-inner')
    expect(inner).toMatch(/min-height:\s*55px/)
    expect(inner).toContain('justify-content: space-between')
  })

  it('a faixa final tem 11 px em mono, maiúsculas e 0,06em', () => {
    const inner = baseOf('.site-footer__bottom-inner')
    expect(inner).toContain('font-size: var(--fs-caption)')
    expect(inner).toContain('letter-spacing: 0.06em')
    expect(inner).toContain('text-transform: uppercase')
  })

  it('o texto do tema some no mobile, que mostra só os direitos e os idiomas', () => {
    expect(baseOf('.site-footer__note')).toContain('display: none')
    expect(inMedia(FOOTER_TABLET, '.site-footer__note')).toMatch(/display:\s*inline/)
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
    expect(css).toMatch(/\.site-cta\[aria-current=["']page["']\]/)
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

describe('botão de voltar ao topo', () => {
  const body = bodiesOf('.scroll-top')

  const button = bodiesOf('.scroll-top .ui-icon-button')

  it('segue o IconButton, com fundo da página e a sombra dura do sistema, porque flutua sobre o conteúdo', () => {
    expect(button).toContain('background: var(--bg)')
    expect(button).toContain('box-shadow: var(--shadow-1)')
    expect(button).not.toMatch(/border:/)
    expect(css).not.toMatch(/\.scroll-top:hover/)
  })

  it('tem alvo de 44 px também com ponteiro fino e fica fixo no canto', () => {
    expect(button).toMatch(/min-width:\s*44px/)
    expect(button).toMatch(/min-height:\s*44px/)
    expect(body).toContain('position: fixed')
  })

  it('escondido não é focável nem clicável', () => {
    const hidden = bodiesOf('.scroll-top[data-visible="false"]')
    expect(hidden).toContain('visibility: hidden')
    expect(hidden).toContain('opacity: 0')
    expect(hidden).toContain('pointer-events: none')
  })

  it('fica a 16 px da base, dentro da faixa final do rodapé, que dá 60 px de folga ao texto do canto', () => {
    expect(body).toMatch(/bottom:\s*var\(--space-3\)/)
    const inner = bodiesOf('.site-footer__bottom-inner')
    const reserved = /padding-inline-end:\s*(\d+)px/.exec(inner)
    expect(reserved).not.toBeNull()
    expect(Number(reserved?.[1])).toBeGreaterThanOrEqual(44 + 16)
  })

  it('tem foco visível pelo token e respeita reduzir movimento', () => {
    const iconButton = readFileSync('src/ui/icon-button.css', 'utf8')
    expect(iconButton).toMatch(/\.ui-icon-button:focus-visible\s*\{[^}]*3px solid var\(--focus\)/)
    expect(css).not.toMatch(/\.scroll-top:focus-visible/)
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toContain('.scroll-top')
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

describe('foco do seletor de idioma', () => {
  it('o anel fica por dentro, para não encostar no chip vizinho preenchido', () => {
    expect(bodiesOf('.lang-switch__link:focus-visible')).toMatch(/outline-offset:\s*-3px/)
  })

  it('no chip preenchido, o anel usa a cor do fundo da página, que contrasta com o preenchimento', () => {
    expect(bodiesOf('.lang-switch__link[aria-current="true"]:focus-visible')).toContain(
      'outline-color: var(--bg)',
    )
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

describe('CTA do header com movimento reduzido', () => {
  it('não se desloca no hover com as animações paradas pelo botão do site', () => {
    expect(bodiesOf('html[data-motion="reduced"] .site-cta:hover')).toContain('transform: none')
  })
})
