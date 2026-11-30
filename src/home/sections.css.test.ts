import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/home/home-sections.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'

const bodyOf = (selector: string, media?: string): string => {
  const source = media ? (css.split(media)[1] ?? '') : (css.split('@media')[0] ?? '')
  return [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')
}

describe('faixa de palavras', () => {
  it('no mobile tem 96 px, borda de 2 px, texto de 56 px e recuo de -20 px', () => {
    const band = bodyOf('.home-marquee')
    expect(band).toContain('height: 96px')
    expect(band).toMatch(/border-bottom:\s*2px solid var\(--text\)/)
    expect(band).toContain('overflow: hidden')
    expect(band).toContain('white-space: nowrap')
    const text = bodyOf('.home-marquee__text')
    expect(text).toContain('font-size: 3.5rem')
    expect(text).toContain('margin-left: -20px')
    expect(text).toContain('letter-spacing: -0.045em')
    expect(bodyOf('.home-marquee__outline')).toContain('-webkit-text-stroke: 1.5px var(--text)')
    expect(bodyOf('.home-marquee__cross')).toContain('color: var(--accent-text)')
  })

  it('no desktop tem 160 px, texto de 104 px, recuo de -60 px e contorno de 2 px', () => {
    expect(bodyOf('.home-marquee', DESKTOP)).toContain('height: 160px')
    const text = bodyOf('.home-marquee__text', DESKTOP)
    expect(text).toContain('font-size: 6.5rem')
    expect(text).toContain('margin-left: -60px')
    expect(bodyOf('.home-marquee__outline', DESKTOP)).toContain('-webkit-text-stroke: 2px')
  })
})

describe('O que eu faço', () => {
  it('a seção tem borda de 2 px e o título sobe de 44 para 72 px com entrelinha 0,9', () => {
    expect(bodyOf('.home-section')).toMatch(/border-bottom:\s*2px solid var\(--text\)/)
    const title = bodyOf('.specialties__title')
    expect(title).toContain('line-height: 0.9')
    expect(title).toContain('letter-spacing: -0.04em')
    expect(title).toMatch(/clamp\(2\.75rem,[^;]*4\.5rem\)/)
  })

  it('no mobile cada linha tem 40 px de número, 12 px de intervalo, 16 px de respiro e linha de 1 px', () => {
    const row = bodyOf('.specialty')
    expect(row).toContain('grid-template-columns: 40px minmax(0, 1fr)')
    expect(row).toContain('column-gap: 12px')
    expect(row).toContain('padding-block: 16px')
    expect(row).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.specialty__tags')).toContain('display: none')
    expect(bodyOf('.specialty__name')).toContain('font-size: 1.5rem')
    expect(bodyOf('.specialty__text')).toContain('font-size: 0.875rem')
  })

  it('no desktop são quatro colunas 72 / 380 / 1fr / 260, 24 px de intervalo e 76 px de altura', () => {
    const row = bodyOf('.specialty', DESKTOP)
    expect(row).toContain('grid-template-columns: 72px 380px minmax(0, 1fr) 260px')
    expect(row).toContain('column-gap: 24px')
    expect(row).toContain('height: 76px')
    expect(bodyOf('.specialty__name', DESKTOP)).toContain('font-size: 1.875rem')
    expect(bodyOf('.specialty__text', DESKTOP)).toContain('font-size: 0.9375rem')
    expect(bodyOf('.specialty__tags', DESKTOP)).toContain('display: flex')
  })

  it('as etiquetas têm 10 px, borda de 2 px na cor do texto e 3 px por 7 px', () => {
    const tag = bodyOf('.specialty__tag')
    expect(tag).toContain('font-size: 0.625rem')
    expect(tag).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(tag).toContain('padding: 3px 7px')
  })

  it('o número usa a cor de acento legível e a última linha fecha com a borda de baixo', () => {
    expect(bodyOf('.specialty__number')).toContain('color: var(--accent-text)')
    expect(bodyOf('.specialty:last-child')).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
  })
})

describe('Projetos em destaque', () => {
  it('o título sobe de 48 para 96 px, com entrelinha 0,88 e -0,045em', () => {
    const title = bodyOf('.featured__title')
    expect(title).toContain('line-height: 0.88')
    expect(title).toContain('letter-spacing: -0.045em')
    expect(title).toMatch(/clamp\(3rem,[^;]*6rem\)/)
  })

  it('no mobile a linha tem a coluna de texto e a de seta de 44 px, com borda de 2 px', () => {
    const row = bodyOf('.featured__row')
    expect(row).toContain('grid-template-columns: auto minmax(0, 1fr) 44px')
    expect(row).toContain('padding-block: 16px')
    expect(row).toMatch(/border-top:\s*2px solid var\(--text\)/)
    expect(bodyOf('.featured__name')).toContain('font-size: 1.875rem')
    expect(bodyOf('.featured__code')).toContain('font-size: 0.6875rem')
    expect(bodyOf('.featured__arrow')).toContain('width: 44px')
  })

  it('no mobile o código e as etiquetas dividem a primeira linha, com o nome embaixo ocupando as duas colunas', () => {
    expect(bodyOf('.featured__tags')).toContain('grid-column: 2')
    expect(bodyOf('.featured__name')).toContain('grid-column: 1 / 3')
    expect(bodyOf('.featured__arrow')).toContain('grid-column: 3')
    expect(css).toContain('.featured__tags::before')
  })

  it('no desktop são quatro colunas 96 / 1fr / 300 / 64, 110 px de altura e título de 52 px', () => {
    const row = bodyOf('.featured__row', DESKTOP)
    expect(row).toContain('grid-template-columns: 96px minmax(0, 1fr) 300px 64px')
    expect(row).toContain('column-gap: 24px')
    expect(row).toContain('height: 110px')
    expect(bodyOf('.featured__name', DESKTOP)).toContain('font-size: 3.25rem')
    expect(bodyOf('.featured__name', DESKTOP)).toContain('letter-spacing: -0.035em')
    expect(bodyOf('.featured__arrow', DESKTOP)).toContain('width: 48px')
  })

  it('no hover e no foco a linha vira laranja de ponta a ponta e a seta fica escura', () => {
    const hover = bodyOf('.featured__row:hover, .featured__row:focus-visible')
    const rule = css.split('.featured__row:hover')[1] ?? ''
    expect(rule).toContain('background: var(--accent)')
    expect(rule).toContain('color: var(--on-accent)')
    expect(rule).toContain('box-shadow: 0 0 0 100vmax var(--accent)')
    expect(rule).toContain('clip-path: inset(0 -100vmax)')
    expect(hover).toBe('')
  })

  it('o link "Ver todos" tem sublinhado laranja de 2 px', () => {
    expect(bodyOf('.featured__all')).toMatch(/border-bottom:\s*2px solid var\(--accent\)/)
    expect(bodyOf('.featured__all')).toContain('min-height: 44px')
  })
})

describe('Vamos conversar?', () => {
  it('é um bloco invertido: fundo na cor do texto e texto na cor do fundo', () => {
    const block = bodyOf('.contact-cta')
    expect(block).toContain('background: var(--text)')
    expect(block).toContain('color: var(--bg)')
  })

  it('o título sobe de 72 para 150 px com entrelinha 0,86 e -0,055em', () => {
    const title = bodyOf('.contact-cta__title')
    expect(title).toContain('line-height: 0.86')
    expect(title).toContain('letter-spacing: -0.055em')
    expect(title).toMatch(/clamp\(4\.5rem,[^;]*9\.375rem\)/)
  })

  it('o botão tem 56 px no mobile e 60 px no desktop, sombra laranja de 5 e 6 px', () => {
    const button = bodyOf('.contact-cta__button')
    expect(button).toContain('min-height: 56px')
    expect(button).toContain('box-shadow: 5px 5px 0 var(--accent)')
    expect(button).toMatch(/border:\s*2px solid var\(--bg\)/)
    const wide = bodyOf('.contact-cta__button', DESKTOP)
    expect(wide).toContain('min-height: 60px')
    expect(wide).toContain('box-shadow: 6px 6px 0 var(--accent)')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga as transições', () => {
    const reduce = css.split('@media (prefers-reduced-motion: reduce)')[1] ?? ''
    expect(reduce).toContain('transition: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('o foco usa o token de foco', () => {
    expect(css).toContain('var(--focus)')
  })
})
