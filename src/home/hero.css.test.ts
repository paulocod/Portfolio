import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/home/hero.css', 'utf8')

const DESKTOP = '@media (min-width: 1024px)'

const bodyOf = (selector: string, media?: string): string => {
  const found: string[] = []
  const source = media ? (css.split(media)[1] ?? '') : css.split('@media')[0]
  for (const match of source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    for (const part of match[1].split(',')) {
      if (part.replace(/\s+/g, ' ').trim() === selector) found.push(match[2])
    }
  }
  return found.join('\n')
}

describe('seção', () => {
  it('tem 760 px no desktop, borda de 2 px na cor do texto e corta o que sobra', () => {
    const body = bodyOf('.hero', DESKTOP)
    expect(body).toContain('min-height: 760px')
    expect(bodyOf('.hero')).toMatch(/border-bottom:\s*2px solid var\(--text\)/)
    expect(bodyOf('.hero')).toContain('overflow: hidden')
    expect(bodyOf('.hero')).toContain('position: relative')
  })

  it('o fundo pontilhado usa o token de divisor, em grade de 24 px e 40% de opacidade', () => {
    const body = bodyOf('.hero__dots')
    expect(body).toContain('radial-gradient(circle, var(--divider) 1px, transparent 1.5px)')
    expect(body).toContain('background-size: 24px 24px')
    expect(body).toContain('opacity: 0.4')
  })

  it('o ruído só existe no desktop, porque a Home mobile não tem', () => {
    expect(bodyOf('.hero__noise')).toContain('display: none')
    expect(bodyOf('.hero__noise', DESKTOP)).toContain('display: block')
  })

  it('o ruído é decorativo: 7% de opacidade e não captura o ponteiro', () => {
    const body = bodyOf('.hero__noise')
    expect(body).toContain('opacity: 0.07')
    expect(body).toContain('pointer-events: none')
  })

  it('a coluna de texto tem gap de 20 px no desktop e 18 px no mobile', () => {
    expect(bodyOf('.hero__inner')).toContain('gap: 18px')
    expect(bodyOf('.hero__inner', DESKTOP)).toContain('gap: 20px')
  })
})

describe('título', () => {
  it('usa a fonte de exibição e o tamanho display dos tokens, em maiúsculas', () => {
    const body = bodyOf('.hero__title')
    expect(body).toContain('font-family: var(--font-display)')
    expect(body).toContain('font-size: min(var(--fs-display-xl), 21.5vw)')
    expect(body).toContain('line-height: var(--lh-display-xl)')
    expect(body).toContain('text-transform: uppercase')
  })

  it('a Home fixa -.055em de espaçamento e, no desktop, entrelinha de .84', () => {
    expect(bodyOf('.hero__title')).toContain('letter-spacing: -0.055em')
    expect(bodyOf('.hero__title', DESKTOP)).toContain('line-height: 0.84')
  })

  it('o título pode passar da coluna: não quebra nem corta o sobrenome', () => {
    expect(bodyOf('.hero__title')).toContain('white-space: nowrap')
  })

  it('nome e sobrenome ficam cada um na sua linha', () => {
    expect(bodyOf('.hero__title span')).toContain('display: block')
  })

  it('o sobrenome é só contorno na cor do texto, recuado 36 px no mobile e 120 px no desktop', () => {
    const base = bodyOf('.hero__title-outline')
    expect(base).toContain('color: transparent')
    expect(base).toMatch(/-webkit-text-stroke:\s*2px var\(--text\)/)
    expect(base).toContain('margin-left: 36px')
    const desktop = bodyOf('.hero__title-outline', DESKTOP)
    expect(desktop).toMatch(/-webkit-text-stroke:\s*3px var\(--text\)/)
    expect(desktop).toContain('margin-left: 120px')
  })
})

describe('cena', () => {
  it('no mobile fica em fluxo, com a largura toda', () => {
    expect(bodyOf('.hero__scene')).not.toContain('position: absolute')
    expect(bodyOf('.hero__scene')).toContain('margin-block: 4px')
  })

  it('no desktop é absoluta, a 40 px do topo, com 600 px de largura', () => {
    const body = bodyOf('.hero__scene', DESKTOP)
    expect(body).toContain('position: absolute')
    expect(body).toContain('top: 40px')
    expect(body).toMatch(/width:\s*min\(600px,/)
  })

  it('a 40 px da direita do contêiner de 1440, e não da janela: acima de 1440 o conteúdo fica parado', () => {
    const body = bodyOf('.hero__scene', DESKTOP)
    expect(body).toContain('right: max(40px, calc((100% - 1440px) / 2 + 40px))')
    expect(body).not.toMatch(/(^|\s)right:\s*40px/)
  })

  it('a cena fica atrás do texto: tudo que não é a cena tem z-index acima', () => {
    const text = bodyOf('.hero__inner > :not(.hero__scene)')
    expect(text).toContain('position: relative')
    expect(text).toMatch(/z-index:\s*1\b/)
    expect(bodyOf('.hero__scene', DESKTOP)).toMatch(/z-index:\s*0\b/)
  })
})

describe('texto de apoio', () => {
  it('a linha de apoio usa Space Grotesk 500, e o parágrafo o texto secundário', () => {
    const lead = bodyOf('.hero__lead')
    expect(lead).toContain('font-family: var(--font-display)')
    expect(lead).toContain('font-weight: 500')
    expect(lead).toContain('line-height: 1.15')
    const body = bodyOf('.hero__body')
    expect(body).toContain('font-family: var(--font-body)')
    expect(body).toContain('color: var(--text-2)')
    expect(body).toContain('font-size: var(--fs-body)')
    expect(body).toContain('line-height: 1.55')
  })

  it('o bloco de apoio tem no máximo 520 px', () => {
    expect(bodyOf('.hero__intro')).toContain('max-width: 520px')
  })

  it('a etiqueta é mono, em maiúsculas, com o ponto laranja', () => {
    const eyebrow = bodyOf('.hero__eyebrow')
    expect(eyebrow).toContain('font-family: var(--font-mono)')
    expect(eyebrow).toContain('text-transform: uppercase')
    expect(eyebrow).toContain('color: var(--text-2)')
    expect(bodyOf('.hero__eyebrow-dot')).toContain('background: var(--accent)')
    expect(bodyOf('.hero__eyebrow-dot')).toContain('border-radius: var(--radius-full)')
  })
})

describe('botões e selo', () => {
  const cta = bodyOf('.hero__cta')

  it('têm 52 px, borda de 2 px, mono 700 em maiúsculas e sombra dura de 5 px', () => {
    expect(cta).toMatch(/min-height:\s*52px/)
    expect(cta).toMatch(/border:\s*2px solid/)
    expect(cta).toContain('font-family: var(--font-mono)')
    expect(cta).toContain('font-weight: 700')
    expect(cta).toContain('text-transform: uppercase')
    expect(cta).toContain('gap: 8px')
  })

  it('a sombra dura é de 4 px no mobile e de 5 px no desktop', () => {
    for (const name of ['.hero__cta--primary', '.hero__cta--secondary']) {
      expect(bodyOf(name), name).toMatch(/box-shadow:\s*4px 4px 0/)
      expect(bodyOf(name, DESKTOP), name).toMatch(/box-shadow:\s*5px 5px 0/)
    }
  })

  it('o principal é laranja com texto on-accent; o secundário é vazado com sombra de divisor', () => {
    const primary = bodyOf('.hero__cta--primary')
    expect(primary).toContain('background: var(--accent)')
    expect(primary).toContain('color: var(--on-accent)')
    expect(primary).toMatch(/box-shadow:\s*4px 4px 0 var\(--text\)/)
    const secondary = bodyOf('.hero__cta--secondary')
    expect(secondary).toContain('background: transparent')
    expect(secondary).toMatch(/border-color:\s*var\(--text\)/)
    expect(secondary).toMatch(/box-shadow:\s*4px 4px 0 var\(--divider\)/)
  })

  it('no hover sobem 3 px, e o foco usa o token com 3 px', () => {
    expect(bodyOf('.hero__cta:hover')).toContain('transform: translate(-3px, -3px)')
    expect(bodyOf('.hero__cta:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })

  it('no mobile ficam empilhados com largura total, e no desktop lado a lado', () => {
    expect(bodyOf('.hero__actions')).toContain('flex-direction: column')
    expect(bodyOf('.hero__actions', DESKTOP)).toContain('flex-direction: row')
  })

  it('o selo de status usa o verde de sucesso dos tokens, em pílula quadrada de 2 px', () => {
    const body = bodyOf('.hero__status')
    expect(body).toMatch(/border:\s*2px solid var\(--success\)/)
    expect(body).toContain('font-size: 0.6875rem')
    expect(body).toContain('color: var(--success)')
    expect(bodyOf('.hero__status-dot')).toContain('background: var(--success)')
  })
})

describe('reduzir movimento', () => {
  it('o hover só troca de cor, sem deslocar', () => {
    const start = css.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(start).toBeGreaterThan(-1)
    expect(css.slice(start)).toMatch(/\.hero__cta:hover\s*\{[^}]*transform:\s*none/)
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
})
