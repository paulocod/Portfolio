import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'

const css = readFileSync('src/contact/contact.css', 'utf8')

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

describe('seção', () => {
  it('pinta o fundo e o texto do tema, corta o que sobra e tem borda de 2 px embaixo', () => {
    const hero = bodyOf('.contact-hero')
    expect(hero).toContain('background: var(--bg)')
    expect(hero).toContain('color: var(--text)')
    expect(hero).toContain('overflow: hidden')
    expect(hero).toMatch(/border-bottom:\s*2px solid var\(--divider\)/)
  })

  it('tem fundo pontilhado de 24 px a 35% e 828 px de altura mínima no desktop', () => {
    expect(bodyOf('.contact-hero__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(bodyOf('.contact-hero__dots')).toContain('opacity: 0.35')
    expect(bodyOf('.contact-hero', DESKTOP)).toContain('min-height: 828px')
    expect(bodyOf('.contact-hero__inner', DESKTOP)).toContain('min-height: 826px')
  })

  it('o sol laranja tem 140 px no mobile e 260 px no desktop, saindo pelo canto', () => {
    const sun = bodyOf('.contact-hero__sun')
    expect(sun).toContain('width: 140px')
    expect(sun).toContain('fill: var(--accent)')
    expect(sun).toContain('top: -30px')
    expect(sun).toContain('right: -40px')
    const wide = bodyOf('.contact-hero__sun', DESKTOP)
    expect(wide).toContain('width: 260px')
    expect(wide).toContain('top: -60px')
    expect(wide).toContain('right: -60px')
  })

  it('o sol não captura o ponteiro e fica atrás do conteúdo', () => {
    expect(bodyOf('.contact-hero__sun')).toContain('pointer-events: none')
    expect(bodyOf('.contact-hero__inner')).toContain('position: relative')
  })
})

describe('título', () => {
  it('sobe de 68 para 112 px, com entrelinha 0,84 e -0,06em', () => {
    const title = bodyOf('.contact-hero__title')
    expect(title).toContain('letter-spacing: -0.06em')
    expect(title).toContain('line-height: 0.84')
    expect(title).toMatch(/font-size:\s*min\(clamp\(4\.25rem,[^;]*7rem\),\s*17vw\)/)
    expect(title).toContain('calc(4.25rem + 44 * ((100vw - 390px) / 1050))')
    expect(title).toContain('overflow-wrap: anywhere')
  })

  it('no desktop o título é limitado pela coluna de 6 partes, para "conversar" caber inteira', () => {
    expect(bodyOf('.contact-hero__title', DESKTOP)).toContain(
      'font-size: min(7rem, calc((min(100vw - 2 * var(--page-margin), 1280px) - 64px) * 6 / 11 / 5.2))',
    )
  })

  it('a segunda palavra é só contorno: 2 px no mobile e 3 px no desktop', () => {
    const outline = bodyOf('.contact-hero__outline')
    expect(outline).toContain('color: transparent')
    expect(outline).toContain('-webkit-text-stroke: 2px var(--text)')
    expect(bodyOf('.contact-hero__outline', DESKTOP)).toContain(
      '-webkit-text-stroke: 3px var(--text)',
    )
  })

  it('o apoio tem 15 px no mobile e 17 px no desktop, com no máximo 520 px', () => {
    expect(bodyOf('.contact-hero__lead')).toContain('font-size: 0.9375rem')
    expect(bodyOf('.contact-hero__lead', DESKTOP)).toContain('font-size: 1.0625rem')
    expect(bodyOf('.contact-hero__lead', DESKTOP)).toContain('max-width: 520px')
  })
})

describe('layout', () => {
  it('no desktop o conteúdo ocupa 6 de 11 partes, com --space-7 até a outra coluna', () => {
    const inner = bodyOf('.contact-hero__inner', DESKTOP)
    expect(bodyOf('.contact-hero__copy', DESKTOP)).toContain('grid-column: 1')
    expect(bodyOf('.contact-hero__channels', DESKTOP)).toContain('grid-column: 1')
    expect(inner).toContain('grid-template-columns: minmax(0, 6fr) minmax(0, 5fr)')
    expect(inner).toContain('column-gap: var(--space-7)')
    expect(inner).toContain('align-items: center')
  })

  it('o gap do texto é --space-3 no mobile e --space-5 no desktop', () => {
    expect(bodyOf('.contact-hero__copy')).toContain('gap: var(--space-3)')
    expect(bodyOf('.contact-hero__copy', DESKTOP)).toContain('gap: var(--space-5)')
  })
})

describe('lista de canais', () => {
  it('no mobile fica numa faixa de largura total, com fundo opaco e borda de 2 px em cima', () => {
    const list = bodyOf('.contact-hero__channels')
    expect(list).toContain('background: var(--bg)')
    expect(list).toMatch(/border-top:\s*2px solid var\(--divider\)/)
    expect(list).toContain('margin: 0 calc(-1 * var(--page-margin))')
  })

  it('no desktop volta ao fluxo da coluna, com borda de 2 px em cima e fundo transparente', () => {
    const list = bodyOf('.contact-hero__channels', DESKTOP)
    expect(list).toContain('background: transparent')
    expect(list).toContain('margin: 0')
  })

  it('a linha tem 56 px no mobile e 60 px no desktop, com linha de 1 px embaixo', () => {
    const row = bodyOf('.contact-row')
    expect(row).toContain('min-height: 56px')
    expect(row).toMatch(/border-bottom:\s*1px solid var\(--divider\)/)
    expect(bodyOf('.contact-row', DESKTOP)).toContain('min-height: 60px')
  })

  it('no mobile a última linha mantém 1 px, porque a seção já fecha com 2 px; no desktop fecha com 2 px', () => {
    expect(bodyOf('.contact-row:last-child')).not.toMatch(/border-bottom:\s*2px/)
    expect(bodyOf('.contact-row:last-child', DESKTOP)).toMatch(
      /border-bottom:\s*2px solid var\(--divider\)/,
    )
  })

  it('as colunas são 96 / 1fr / 24 no mobile e 120 / 1fr / 28 no desktop', () => {
    expect(bodyOf('.contact-row__link')).toContain(
      'grid-template-columns: 96px minmax(0, 1fr) 24px',
    )
    expect(bodyOf('.contact-row__link', DESKTOP)).toContain(
      'grid-template-columns: 120px minmax(0, 1fr) 28px',
    )
  })

  it('o rótulo é mono de 10 px (11 no desktop) e o valor é display de 18 px (22 no desktop)', () => {
    expect(bodyOf('.contact-row__label')).toContain('font-size: 0.625rem')
    expect(bodyOf('.contact-row__label', DESKTOP)).toContain('font-size: 0.6875rem')
    expect(bodyOf('.contact-row__value')).toContain('font-size: 1.125rem')
    expect(bodyOf('.contact-row__value', DESKTOP)).toContain('font-size: 1.375rem')
    expect(bodyOf('.contact-row__value')).toContain('font-weight: 500')
  })

  it('o valor e a seta trocam de cor em 160 ms', () => {
    expect(bodyOf('.contact-row__value')).toMatch(/transition:\s*color 160ms ease-out/)
    expect(bodyOf('.contact-row__icon')).toMatch(/transition:\s*color 160ms ease-out/)
    expect(css).toMatch(/\.contact-row__link:hover \.contact-row__icon/)
  })

  it('o valor quebra no meio quando não cabe, para não vazar', () => {
    expect(bodyOf('.contact-row__value')).toContain('overflow-wrap: anywhere')
  })

  it('o hover deixa o valor laranja e o foco mostra um anel de 3 px', () => {
    expect(bodyOf('.contact-row__link:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
    expect(css).toMatch(/\.contact-row__link:hover \.contact-row__value/)
    expect(
      bodyOf('.contact-row__link:hover .contact-row__value', '@media (hover: hover)'),
    ).toContain('color: var(--accent-text)')
  })

  it('as redes e os PDFs são chips de 44 px com contorno de 2 px', () => {
    const chip = bodyOf('.contact-row__chip')
    expect(chip).toContain('min-height: 44px')
    expect(chip).toMatch(/border:\s*2px solid var\(--text\)/)
    expect(bodyOf('.contact-row__chip:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
  })

  it('o rótulo da linha com vários links ocupa a primeira coluna, e os links ficam ao lado', () => {
    expect(bodyOf('.contact-row--multi')).toContain('grid-template-columns: 96px minmax(0, 1fr)')
    expect(bodyOf('.contact-row--multi', DESKTOP)).toContain(
      'grid-template-columns: 120px minmax(0, 1fr)',
    )
    expect(bodyOf('.contact-row__chips')).toContain('flex-wrap: wrap')
  })
})

describe('movimento e tokens', () => {
  it('reduzir movimento desliga transições', () => {
    const reduce = mediaBody('@media (prefers-reduced-motion: reduce)')
    expect(reduce).toContain('transition: none')
    expect(reduce).toContain('.contact-row__value')
    expect(reduce).toContain('.contact-row__icon')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})

describe('ficha de contato', () => {
  it('é o cartão do desenho: borda de 2 px, fundo de superfície e sombra dura laranja', () => {
    const card = bodyOf('.contact-card')
    expect(card).toMatch(/border:\s*var\(--bw\) solid var\(--divider\)/)
    expect(card).toContain('background: var(--surface)')
    expect(bodyOf('.contact-card', DESKTOP)).toContain('box-shadow: 10px 10px 0 var(--accent)')
    expect(bodyOf('.contact-card', DESKTOP)).toContain('padding: var(--space-5)')
  })

  it('no desktop ocupa a coluna de 5 partes, ao lado do texto e da lista', () => {
    const card = bodyOf('.contact-card', DESKTOP)
    expect(card).toContain('grid-column: 2')
    expect(card).toContain('grid-row: 1 / span 2')
  })

  it('o e-mail é display, quebra no meio se não cabe, fica laranja no hover e tem anel de foco', () => {
    const email = bodyOf('.contact-card__email')
    expect(email).toContain('font-family: var(--font-display)')
    expect(email).toContain('overflow-wrap: anywhere')
    expect(bodyOf('.contact-card__email:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
    expect(bodyOf('.contact-card__email:hover', '@media (hover: hover)')).toContain(
      'color: var(--accent-text)',
    )
    expect(mediaBody('@media (prefers-reduced-motion: reduce)')).toContain('.contact-card__email')
  })

  it('o prazo de resposta é texto de apoio', () => {
    expect(bodyOf('.contact-card__reply')).toContain('color: var(--text-2)')
  })
})

describe('botão de copiar', () => {
  it('sem JavaScript fica fora da tela e da árvore de acessibilidade; com JavaScript aparece', () => {
    expect(bodyOf('.contact-copy')).toContain('display: none')
    expect(bodyOf('.js .contact-copy')).toContain('display: block')
  })
})

describe('ficha de contato no mobile', () => {
  it('a faixa de canais fecha com linha de 2 px embaixo, que some no desktop', () => {
    expect(bodyOf('.contact-hero__channels')).toMatch(
      /border-bottom:\s*var\(--bw\) solid var\(--divider\)/,
    )
    expect(bodyOf('.contact-hero__channels', DESKTOP)).toContain('border-bottom: 0')
  })

  it('o cartão fica a --space-4 da faixa e do fim da seção, com sombra de 6 px', () => {
    const card = bodyOf('.contact-card')
    expect(card).toContain('margin-block: var(--space-4)')
    expect(card).toContain('box-shadow: 6px 6px 0 var(--accent)')
    expect(bodyOf('.contact-card', DESKTOP)).toContain('margin-block: 0')
  })

  it('o botão ocupa a largura toda com o prazo embaixo; no desktop ficam lado a lado', () => {
    const actions = bodyOf('.contact-card__actions')
    expect(actions).toContain('flex-direction: column')
    expect(actions).toContain('align-items: stretch')
    expect(bodyOf('.contact-copy__button')).toContain('width: 100%')
    expect(bodyOf('.contact-card__actions', DESKTOP)).toContain('flex-direction: row')
    expect(bodyOf('.contact-card__actions', DESKTOP)).toContain('align-items: center')
    expect(bodyOf('.contact-copy__button', DESKTOP)).toContain('width: auto')
  })

  it('o rótulo "Ficha de contato" só aparece no desktop, como no desenho', () => {
    expect(bodyOf('.contact-card__tag')).toContain('display: none')
    expect(bodyOf('.contact-card__tag', DESKTOP)).toContain('display: inline')
  })
})

describe('largura do botão de copiar', () => {
  it('tem largura mínima do rótulo mais longo, para o prazo ao lado não andar quando o rótulo muda', () => {
    const longest = Math.max(
      ...[pt, en].flatMap((messages) =>
        [messages.Contact.Copy, messages.Contact.Copied, messages.Contact.CopyFailed].map(
          (label) => [...label].length,
        ),
      ),
    )
    const button = bodyOf('.contact-copy__button')
    const match =
      /min-width:\s*calc\((\d+)ch \+ (\d+) \* var\(--ls-button\) \+ 2 \* var\(--space-4\) \+ 2 \* var\(--bw\)\)/.exec(
        button,
      )
    expect(match).not.toBeNull()
    expect(Number(match?.[1])).toBe(longest)
    expect(Number(match?.[2])).toBe(longest)
  })
})
