import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/lab/lab.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'

const mediaBody = (media: string): string => {
  const start = css.indexOf(`${media} {`)
  if (start === -1) return ''
  const open = css.indexOf('{', start)
  let depth = 0
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}') depth -= 1
    if (depth === 0) return css.slice(open + 1, index)
  }
  return ''
}

const bodyOf = (selector: string, media?: string): string => {
  const source = media ? mediaBody(media) : (css.split('@media')[0] ?? '')
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')
}

describe('fundo do tema', () => {
  it.each(['.lab-hero', '.lab-section'])('%s pinta o fundo e o texto do tema', (selector) => {
    const body = bodyOf(selector)
    expect(body).toContain('background: var(--bg)')
    expect(body).toContain('color: var(--text)')
  })
})

describe('cabeçalho', () => {
  it('tem pontilhado, borda de 2 px e 260 px no desktop', () => {
    expect(bodyOf('.lab-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.lab-hero')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.lab-hero', DESKTOP)).toContain('min-height: 260px')
  })

  it('o título sobe de 64 para 140 px, com entrelinha 0,86 e depois 0,82 e -0,06em', () => {
    const title = bodyOf('.lab-hero__title')
    expect(title).toContain('letter-spacing: -0.06em')
    expect(title).toContain('line-height: 0.86')
    expect(title).toMatch(/font-size:\s*min\(clamp\(4rem,[^;]*8\.75rem\),\s*16\.4vw\)/)
    expect(title).toContain('calc(4rem + 76 * ((100vw - 390px) / 1050))')
    expect(bodyOf('.lab-hero__title', DESKTOP)).toContain('line-height: 0.82')
  })

  it('a barra é laranja legível e "Lab" é só contorno: 2 px no mobile e 3 px no desktop', () => {
    expect(bodyOf('.lab-hero__slash')).toContain('color: var(--accent-text)')
    expect(bodyOf('.lab-hero__outline')).toContain('color: transparent')
    expect(bodyOf('.lab-hero__outline')).toContain('-webkit-text-stroke: 2px var(--text)')
    expect(bodyOf('.lab-hero__outline', DESKTOP)).toContain('-webkit-text-stroke: 3px var(--text)')
  })
})

describe('destaque', () => {
  it('no mobile é uma coluna de card com sombra de 5 px; no desktop são duas colunas 7 e 5 com 260 px e sombra de 6 px', () => {
    const card = bodyOf('.lab-featured')
    expect(card).toContain('background: var(--surface)')
    expect(card).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(card).toContain('box-shadow: 5px 5px 0 var(--divider)')
    const wide = bodyOf('.lab-featured', DESKTOP)
    expect(wide).toContain('grid-template-columns: minmax(0, 7fr) minmax(0, 5fr)')
    expect(wide).toContain('min-height: 260px')
    expect(wide).toContain('box-shadow: 6px 6px 0 var(--divider)')
  })

  it('o título tem 26 px no mobile e 40 px no desktop, com -0,03em', () => {
    expect(bodyOf('.lab-featured__title')).toContain('font-size: 1.625rem')
    expect(bodyOf('.lab-featured__title')).toContain('letter-spacing: -0.03em')
    expect(bodyOf('.lab-featured__title', DESKTOP)).toContain('font-size: 2.5rem')
  })

  it('a meta é mono laranja legível de 11 px', () => {
    const meta = bodyOf('.lab-featured__meta')
    expect(meta).toContain('color: var(--accent-text)')
    expect(meta).toContain('font-size: 0.6875rem')
  })

  it('o sumário só aparece no desktop, no painel elevado com divisória, e a chamada fica no painel', () => {
    expect(bodyOf('.lab-featured__outline')).toContain('display: none')
    expect(bodyOf('.lab-featured__outline', DESKTOP)).toContain('display: flex')
    const panel = bodyOf('.lab-featured__aside', DESKTOP)
    expect(panel).toContain('background: var(--elevated)')
    expect(panel).toMatch(/border-left:\s*2px solid var\(--text\)/)
  })

  it('os assuntos do destaque só aparecem no desktop, como no artboard mobile', () => {
    expect(bodyOf('.lab-featured__tags')).toContain('display: none')
    expect(bodyOf('.lab-featured__tags', DESKTOP)).toContain('display: flex')
  })

  it('a chamada é laranja legível, e o foco tem anel de 3 px', () => {
    expect(bodyOf('.lab-featured__cta')).toContain('color: var(--accent-text)')
    expect(bodyOf('.lab-featured:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })
})

describe('cartões com hover', () => {
  it('o hover sobe 4 px e a sombra de 10 px vira laranja, só com hover', () => {
    expect(css.split('@media (hover: hover)')[0]).not.toMatch(/:hover/)
    const hover = bodyOf('.lab-featured:hover', '@media (hover: hover)')
    expect(hover).toContain('transform: translate(-4px, -4px)')
    expect(hover).toContain('box-shadow: 10px 10px 0 var(--accent)')
    const front = bodyOf('.lab-front:hover', '@media (hover: hover)')
    expect(front).toContain('transform: translate(-4px, -4px)')
  })

  it('o foco mostra o mesmo deslocamento e a mesma sombra', () => {
    const focus = bodyOf('.lab-front:focus-visible')
    expect(focus).toContain('transform: translate(-4px, -4px)')
    expect(focus).toContain('box-shadow: 10px 10px 0 var(--accent)')
  })
})

describe('artigos', () => {
  it('o cabeçalho tem o rótulo laranja legível e o link "Todos" com sublinhado laranja e 44 px', () => {
    expect(bodyOf('.lab-section__label')).toContain('color: var(--accent-text)')
    const all = bodyOf('.lab-articles__all')
    expect(all).toContain('min-height: 44px')
    expect(bodyOf('.lab-articles__all-text')).toMatch(/border-bottom:\s*2px solid var\(--accent\)/)
  })

  it('no mobile a data e o assunto dividem a primeira linha e o título fica embaixo; no desktop são três colunas 110 / 1fr / 130, com 62 px', () => {
    const mobile = bodyOf('.lab-article__link')
    expect(mobile).toContain('display: grid')
    expect(mobile).toContain('grid-template-columns: auto minmax(0, 1fr)')
    expect(bodyOf('.lab-article__title')).toContain('grid-column: 1 / -1')
    expect(bodyOf('.lab-article__tag')).not.toContain('display: none')
    expect(css).not.toMatch(/order:\s*-1/)
    const wide = bodyOf('.lab-article__link', DESKTOP)
    expect(wide).toContain('grid-template-columns: 110px minmax(0, 1fr) 130px')
    expect(wide).toContain('column-gap: 20px')
    expect(wide).toContain('min-height: 61px')
    expect(bodyOf('.lab-article:last-child .lab-article__link', DESKTOP)).toContain(
      'min-height: 60px',
    )
  })

  it('cada linha tem borda de cima de 1 px e a última também embaixo', () => {
    expect(bodyOf('.lab-article')).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.lab-article:last-child')).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
  })

  it('o título da linha tem 16 px no mobile e 17 px no desktop', () => {
    expect(bodyOf('.lab-article__title')).toContain('font-size: 1rem')
    expect(bodyOf('.lab-article__title', DESKTOP)).toContain('font-size: 1.0625rem')
  })

  it('a grade é 8 por 4 com 48 px no desktop, e o painel lateral some no mobile', () => {
    expect(bodyOf('.lab-articles__inner', DESKTOP)).toContain(
      'grid-template-columns: minmax(0, 8fr) minmax(0, 4fr)',
    )
    expect(bodyOf('.lab-articles__inner', DESKTOP)).toContain('column-gap: 48px')
    expect(bodyOf('.lab-aside')).toContain('display: none')
    expect(bodyOf('.lab-aside', DESKTOP)).toContain('display: flex')
  })
})

describe('frentes', () => {
  it('são uma coluna no mobile com sombra de 5 px e três colunas com gap de 24 px no desktop', () => {
    expect(bodyOf('.lab-fronts__grid')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(bodyOf('.lab-fronts__grid', DESKTOP)).toContain(
      'grid-template-columns: repeat(3, minmax(0, 1fr))',
    )
    expect(bodyOf('.lab-fronts__grid', DESKTOP)).toContain('gap: 24px')
    expect(bodyOf('.lab-front')).toContain('box-shadow: 5px 5px 0 var(--divider)')
    expect(bodyOf('.lab-front', DESKTOP)).toContain('box-shadow: 6px 6px 0 var(--divider)')
  })

  it('o cartão reservado é tracejado e sem sombra, e o item da lista que o envolve só aparece no desktop', () => {
    const placeholder = bodyOf('.lab-front--placeholder')
    expect(placeholder).toMatch(/border:\s*2px dashed var\(--divider\)/)
    expect(placeholder).toContain('box-shadow: none')
    expect(bodyOf('.lab-fronts__reserved')).toContain('display: none')
    expect(bodyOf('.lab-fronts__reserved', DESKTOP)).toContain('display: block')
  })

  it('o título da frente tem 22 px no mobile e 24 px no desktop', () => {
    expect(bodyOf('.lab-front__title')).toContain('font-size: 1.375rem')
    expect(bodyOf('.lab-front__title', DESKTOP)).toContain('font-size: 1.5rem')
  })
})

describe('estado vazio', () => {
  it('é um bloco tracejado legível, com a ação de 44 px', () => {
    const empty = bodyOf('.lab-empty')
    expect(empty).toMatch(/border:\s*2px dashed var\(--divider\)/)
    expect(empty).toContain('color: var(--text-2)')
    expect(bodyOf('.lab-empty__action')).toContain('min-height: 44px')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga transições e deslocamentos', () => {
    const reduce = mediaBody('@media (prefers-reduced-motion: reduce)')
    expect(reduce).toContain('transition: none')
    expect(reduce).toContain('transform: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
