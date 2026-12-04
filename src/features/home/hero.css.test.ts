import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../../components/ui/cssRules'

const PATH = 'src/features/home/hero.css'
const css = readFileSync(PATH, 'utf8')
const body = cssBody(PATH)

const DESKTOP = '@media (min-width: 1024px)'
const PHONE = '@media (width < 768px)'

describe('seção', () => {
  it('tem 760 px no desktop, borda na cor da linha estrutural, corta o que sobra e isola as camadas', () => {
    expect(body('.hero', DESKTOP)).toContain('min-height: 760px')
    const base = body('.hero')
    expect(base).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(base).toContain('overflow: hidden')
    expect(base).toContain('position: relative')
    expect(base).toContain('isolation: isolate')
  })

  it('o fundo pontilhado usa o token de divisor, em grade da escala e 40% de opacidade', () => {
    const dots = body('.hero__dots')
    expect(dots).toContain('radial-gradient(circle, var(--divider) 1px, transparent 1.5px)')
    expect(dots).toContain('background-size: var(--space-4) var(--space-4)')
    expect(dots).toContain('opacity: 0.4')
  })

  it('o ruído é decorativo e só existe no desktop', () => {
    expect(body('.hero__noise')).toContain('display: none')
    expect(body('.hero__noise')).toContain('pointer-events: none')
    expect(body('.hero__noise', DESKTOP)).toContain('display: block')
  })

  it('a coluna de texto usa a escala: 16 px no mobile e 24 px no desktop', () => {
    expect(body('.hero__inner')).toContain('gap: var(--space-3)')
    expect(body('.hero__inner')).toContain('padding-block: var(--space-5) var(--space-6)')
    expect(body('.hero__inner', DESKTOP)).toContain('gap: var(--space-4)')
    expect(body('.hero__inner', DESKTOP)).toContain('padding-block: var(--space-7) var(--space-6)')
  })
})

describe('título', () => {
  it('usa a fonte de exibição e o tamanho display dos tokens, em maiúsculas e sem quebrar', () => {
    const title = body('.hero__title')
    expect(title).toContain('font-family: var(--font-display)')
    expect(title).toContain('font-size: min(var(--fs-display-xl), 21.5vw)')
    expect(title).toContain('line-height: var(--lh-display-xl)')
    expect(title).toContain('text-transform: uppercase')
    expect(title).toContain('white-space: nowrap')
    expect(body('.hero__title span')).toContain('display: block')
  })

  it('o sobrenome é só contorno, recuado pela escala', () => {
    const outline = body('.hero__title-outline')
    expect(outline).toContain('color: transparent')
    expect(outline).toMatch(/-webkit-text-stroke:\s*var\(--bw\) var\(--text\)/)
    expect(outline).toContain('margin-left: var(--space-5)')
    expect(body('.hero__title-outline', DESKTOP)).toContain('margin-left: var(--space-9)')
  })
})

describe('cena', () => {
  it('no mobile fica em fluxo, com a largura toda', () => {
    expect(body('.hero__scene')).not.toContain('position: absolute')
    expect(body('.hero__scene')).toContain('margin-block: var(--space-1)')
  })

  it('abaixo de 768 px sangra a tela, como no HomeM, e de 768 px para cima fica na largura do contêiner', () => {
    expect(body('.hero__scene', PHONE)).toContain('margin-inline: calc(-1 * var(--page-margin))')
    expect(body('.hero')).toContain('overflow: hidden')
    expect(body('.hero__scene', '@media (min-width: 768px)')).toBe('')
    expect(body('.hero__scene')).not.toContain('margin-inline')
  })

  it('a margem negativa da cena no celular é o mesmo token que tira a margem do contêiner da página', () => {
    const layout = cssBody('src/components/layout/layout.css')
    const token = /margin-inline:\s*calc\(-1 \* var\((--[\w-]+)\)\)/.exec(
      body('.hero__scene', PHONE),
    )?.[1]
    expect(token).toBe('--page-margin')
    expect(layout('.page-container')).toContain(`width: min(100% - 2 * var(${token}), 1280px)`)
    expect(layout(':root')).toMatch(new RegExp(`${token}:\\s*16px`))
  })

  it('no desktop fica atrás do texto, a 36 px do topo e 40 px da direita do contêiner de 1440, como no HomeFinal', () => {
    const scene = body('.hero__scene', DESKTOP)
    expect(scene).toContain('position: absolute')
    expect(scene).toMatch(/z-index:\s*0\b/)
    expect(scene).toContain('top: calc(var(--space-5) + var(--space-1))')
    expect(scene.replace(/\s+/g, ' ')).toContain(
      'right: max( calc(var(--space-5) + var(--space-2)), calc((100% - 1440px) / 2 + var(--space-5) + var(--space-2)) )',
    )
    expect(scene).toContain('width: min(600px, 52vw)')
    expect(body('.hero__inner > :not(.hero__scene)')).toMatch(/z-index:\s*1\b/)
  })
})

describe('texto de apoio', () => {
  it('a linha de apoio usa o nível h3 dos tokens, e o parágrafo o corpo em texto secundário', () => {
    const lead = body('.hero__lead')
    expect(lead).toContain('font-family: var(--font-display)')
    expect(lead).toContain('font-size: var(--fs-h3)')
    expect(lead).toContain('font-weight: var(--fw-h3)')
    const text = body('.hero__body')
    expect(text).toContain('color: var(--text-2)')
    expect(text).toContain('font-size: var(--fs-body)')
    expect(text).toContain('line-height: var(--lh-body)')
  })

  it('a etiqueta é mono, no tamanho de rótulo, com o ponto laranja', () => {
    const eyebrow = body('.hero__eyebrow')
    expect(eyebrow).toContain('font-family: var(--font-mono)')
    expect(eyebrow).toContain('font-size: var(--fs-label)')
    expect(eyebrow).toContain('color: var(--text-2)')
    expect(body('.hero__eyebrow-dot')).toContain('background: var(--accent)')
  })
})

describe('botão e selo', () => {
  it('o botão é o do componente base: aqui só ganha altura', () => {
    const cta = body('.hero__buttons .hero__cta')
    expect(cta).toContain('min-height: 52px')
    expect(css).not.toMatch(/\.hero__cta[^{]*\{[^}]*(background|border|box-shadow|color):/)
  })

  it('botão e link ficam lado a lado e quebram linha no mobile; o selo vem embaixo', () => {
    expect(body('.hero__actions')).toContain('flex-direction: column')
    const buttons = body('.hero__buttons')
    expect(buttons).toContain('flex-wrap: wrap')
    expect(buttons).toContain('align-items: center')
    expect(buttons).toContain('gap: var(--space-3) var(--space-4)')
  })

  it('o link de contato é mono, alvo de 44 px e sublinhado em laranja no texto', () => {
    const talk = body('.hero__talk')
    expect(talk).toContain('display: inline-flex')
    expect(talk).toContain('min-height: 44px')
    expect(talk).toContain('font-family: var(--font-mono)')
    expect(talk).toContain('text-transform: uppercase')
    expect(body('.hero__talk-text')).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--accent\)/)
    expect(body('.hero__talk:focus-visible')).toContain('outline: 3px solid var(--focus)')
  })

  it('o selo é texto secundário em mono, sem borda, com o ponto verde de sucesso', () => {
    const status = body('.hero__status')
    expect(status).not.toContain('border')
    expect(status).toContain('color: var(--text-2)')
    expect(status).toContain('font-family: var(--font-mono)')
    expect(status).toContain('font-size: var(--fs-label)')
    expect(body('.hero__status-dot')).toContain('background: var(--success)')
  })
})

describe('só tokens', () => {
  it('não usa cor, fonte nem !important soltos e só os breakpoints dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
    expect(css).not.toContain('!important')
    expect(css).not.toMatch(/font-family:(?!\s*var\()/)
    const widths = [...css.matchAll(/\(min-width:\s*(\d+)px\)/g)].map((match) => Number(match[1]))
    for (const width of widths) expect([768, 1024, 1440]).toContain(width)
  })

  it('padding, margin e gap só com a escala --space-*', () => {
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})

describe('nome e cena no tema claro', () => {
  const LIGHT = ':root[data-theme="light"] .hero__title-outline'

  it('o nome fica numa camada acima da cena, nos dois temas', () => {
    expect(body('.hero__inner > :not(.hero__scene)')).toContain('position: relative')
    expect(body('.hero__inner > :not(.hero__scene)')).toMatch(/z-index:\s*1\b/)
    expect(body('.hero__scene', DESKTOP)).toMatch(/z-index:\s*0\b/)
  })

  it('no tema claro o contorno de "Campos" é preenchido com o fundo, e a cena escura não aparece através das letras', () => {
    expect(body(LIGHT)).toContain('color: var(--bg)')
    expect(body(LIGHT)).not.toMatch(/z-index|position/)
  })

  it('no tema escuro o contorno segue vazado, como no HomeFinal', () => {
    expect(body('.hero__title-outline')).toContain('color: transparent')
    expect(css).not.toMatch(/data-theme="dark"/)
  })
})
