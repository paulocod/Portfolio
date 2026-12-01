import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/experience/experience.css', 'utf8')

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
  it.each(['.experience-hero', '.experience-job'])(
    '%s pinta o fundo e o texto do tema',
    (selector) => {
      const body = bodyOf(selector)
      expect(body).toContain('background: var(--bg)')
      expect(body).toContain('color: var(--text)')
    },
  )
})

describe('cabeçalho', () => {
  it('tem pontilhado, borda de 2 px e 320 px no desktop', () => {
    expect(bodyOf('.experience-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.experience-hero')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.experience-hero', DESKTOP)).toContain('min-height: 320px')
  })

  it('o título sobe de 56 para 150 px, com entrelinha 0,86 e depois 0,82 e -0,06em', () => {
    const title = bodyOf('.experience-hero__title')
    expect(title).toContain('letter-spacing: -0.06em')
    expect(title).toContain('line-height: 0.86')
    expect(title).toMatch(/font-size:\s*min\(clamp\(3\.5rem,[^;]*9\.375rem\),\s*14\.4vw\)/)
    expect(title).toContain('calc(3.5rem + 94 * ((100vw - 390px) / 1050))')
    expect(title).toContain('overflow-wrap: anywhere')
    expect(bodyOf('.experience-hero__title', DESKTOP)).toContain('line-height: 0.82')
  })

  it('os botões de currículo têm 52 px no mobile, em coluna, e 48 px no desktop, em linha com 16 px', () => {
    expect(bodyOf('.experience-hero__actions')).toContain('flex-direction: column')
    expect(bodyOf('.experience-hero__actions', DESKTOP)).toContain('flex-direction: row')
    expect(bodyOf('.experience-hero__actions', DESKTOP)).toContain('gap: 16px')
    expect(bodyOf('.experience-hero__button')).toContain('min-height: 52px')
    expect(bodyOf('.experience-hero__button', DESKTOP)).toContain('min-height: 48px')
    expect(bodyOf('.experience-hero__button')).toContain('gap: 8px')
  })

  it('o primeiro botão é laranja com sombra de 4 px clara e o segundo é contornado com sombra divisória', () => {
    expect(bodyOf('.experience-hero__button--primary')).toContain('background: var(--accent)')
    expect(bodyOf('.experience-hero__button--primary')).toContain(
      'box-shadow: 4px 4px 0 var(--text)',
    )
    expect(bodyOf('.experience-hero__button--secondary')).toContain(
      'box-shadow: 4px 4px 0 var(--divider)',
    )
  })

  it('o texto dos botões não quebra em duas linhas', () => {
    expect(bodyOf('.experience-hero__button')).toContain('white-space: nowrap')
  })

  it('o foco tem anel de 3 px e o hover só vale com hover', () => {
    expect(bodyOf('.experience-hero__button:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
    expect(css.split('@media (hover: hover)')[0]).not.toMatch(/\.experience-hero__button:hover/)
    expect(bodyOf('.experience-hero__button:hover', '@media (hover: hover)')).toContain(
      'transform: translate(-3px, -3px)',
    )
  })
})

describe('cargo', () => {
  it('no mobile é uma coluna com 16 px de intervalo, 28 px de respiro e borda de 2 px; no desktop são três colunas 280 / 1fr / 360 com 40 px', () => {
    const job = bodyOf('.experience-job__grid')
    expect(job).toContain('flex-direction: column')
    expect(job).toContain('gap: 16px')
    const wide = bodyOf('.experience-job__grid', DESKTOP)
    expect(wide).toContain('grid-template-columns: 280px minmax(0, 1fr) 360px')
    expect(wide).toContain('column-gap: 40px')
    expect(wide).toContain('align-items: center')
    expect(wide).not.toContain('flex: 1')
    expect(wide).toContain('width: min(100% - 2 * var(--page-margin), 1280px)')
    expect(bodyOf('.experience-job')).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
    expect(bodyOf('.experience-job', DESKTOP)).toContain('min-height: 400px')
  })

  it('o ano é contorno de 44 px no mobile e 56 px no desktop: laranja no cargo atual e claro nos outros', () => {
    const year = bodyOf('.experience-job__year')
    expect(year).toContain('font-size: 2.75rem')
    expect(year).toContain('color: transparent')
    expect(year).toContain('-webkit-text-stroke: 2px var(--text)')
    expect(bodyOf('.experience-job__year', DESKTOP)).toContain('font-size: 3.5rem')
    expect(bodyOf('.experience-job--current .experience-job__year')).toContain(
      '-webkit-text-stroke: 2px var(--accent-text)',
    )
  })

  it('a empresa tem 28 px no mobile e 32 px no desktop, com entrelinha 1 e -0,03em', () => {
    const company = bodyOf('.experience-job__company')
    expect(company).toContain('font-size: 1.75rem')
    expect(company).toContain('letter-spacing: -0.03em')
    expect(company).toContain('line-height: 1')
    expect(bodyOf('.experience-job__company', DESKTOP)).toContain('font-size: 2rem')
  })

  it('o rótulo é mono laranja legível de 11 px, maiúsculo', () => {
    const label = bodyOf('.experience-job__label')
    expect(label).toContain('color: var(--accent-text)')
    expect(label).toContain('font-size: 0.6875rem')
    expect(label).toContain('text-transform: uppercase')
  })

  it('a lista de responsabilidades tem 14 px (15 no desktop) e linha de 1 px entre os itens', () => {
    expect(bodyOf('.experience-job__list')).toContain('font-size: 0.875rem')
    expect(bodyOf('.experience-job__list', DESKTOP)).toContain('font-size: 0.9375rem')
    expect(bodyOf('.experience-job__list li')).toMatch(/border-top:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.experience-job__list li:last-child')).toMatch(
      /border-bottom:\s*1px solid var\(--divider\)/,
    )
  })

  it('as contribuições aparecem em todas as larguras, com 14 px no mobile e 15 px no desktop, e no máximo 54ch', () => {
    expect(bodyOf('.experience-job__contribution')).not.toContain('display: none')
    expect(bodyOf('.experience-job__contribution p')).toContain('max-width: 54ch')
    expect(bodyOf('.experience-job__contribution p')).not.toContain('display: none')
    expect(bodyOf('.experience-job__contribution p', DESKTOP)).not.toContain('display: none')
    expect(bodyOf('.experience-job__contribution p')).toContain('font-size: 0.875rem')
    expect(bodyOf('.experience-job__contribution p', DESKTOP)).toContain('font-size: 0.9375rem')
  })

  it('a linha do título e dos botões quebra em vez de apertar o título até partir a palavra', () => {
    const row = bodyOf('.experience-hero__row', DESKTOP)
    expect(row).toContain('flex-wrap: wrap')
    expect(row).toContain('gap: 14px 24px')
  })

  it('o cartão de resultados é de superfície, com sombra dura de 5 px no mobile e 6 px no desktop', () => {
    const card = bodyOf('.experience-job__card')
    expect(card).toContain('background: var(--surface)')
    expect(card).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(card).toContain('box-shadow: 5px 5px 0 var(--divider)')
    expect(card).toContain('padding: 16px')
    expect(bodyOf('.experience-job__card', DESKTOP)).toContain(
      'box-shadow: 6px 6px 0 var(--divider)',
    )
    expect(bodyOf('.experience-job__card', DESKTOP)).toContain('padding: 20px')
  })

  it('o número do resultado tem 36 px no mobile e 44 px no desktop', () => {
    expect(bodyOf('.experience-job__metric-value')).toContain('font-size: 2.25rem')
    expect(bodyOf('.experience-job__metric-value', DESKTOP)).toContain('font-size: 2.75rem')
    expect(bodyOf('.experience-job__metric-value')).toContain('letter-spacing: -0.04em')
  })

  it('as tecnologias têm 10 px, borda de 2 px e 3 px por 7 px', () => {
    const tag = bodyOf('.experience-job__tag')
    expect(tag).toContain('font-size: 0.625rem')
    expect(tag).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(tag).toContain('padding: 3px 7px')
  })

  it('o último cargo não fecha com borda no mobile, e fecha no desktop', () => {
    expect(bodyOf('.experience-job:last-child')).toContain('border-bottom: 0')
    expect(bodyOf('.experience-job:last-child', DESKTOP)).toMatch(
      /border-bottom:\s*2px solid var\(--divider\)/,
    )
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga a transição e o deslocamento do botão', () => {
    const reduce = mediaBody('@media (prefers-reduced-motion: reduce)')
    expect(reduce).toContain('transition: none')
    expect(reduce).toContain('transform: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
