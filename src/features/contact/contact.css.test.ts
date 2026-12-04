import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../../messages'

const css = readFileSync('src/features/contact/contact.css', 'utf8')
const copyCss = readFileSync('src/components/copy-email/copy-email.css', 'utf8')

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

const rulesIn = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')

const copyOf = (selector: string): string => rulesIn(copyCss, selector)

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
  it('pinta o fundo e o texto do tema e corta o que sobra, sem linha embaixo antes do rodapé', () => {
    const hero = bodyOf('.contact-hero')
    expect(hero).toContain('background: var(--bg)')
    expect(hero).toContain('color: var(--text)')
    expect(hero).toContain('overflow: hidden')
    expect(hero).not.toContain('border-bottom')
  })

  it('tem 620 px de altura mínima no celular e 760 px no desktop', () => {
    expect(bodyOf('.contact-hero')).toContain('min-height: 620px')
    expect(bodyOf('.contact-hero', DESKTOP)).toContain('min-height: 760px')
  })

  it('o fundo pontilhado é de 24 px a 60%', () => {
    const dots = bodyOf('.contact-hero__dots')
    expect(dots).toContain('radial-gradient(circle, var(--divider) 1px, transparent 1.5px)')
    expect(dots).toContain('background-size: 24px 24px')
    expect(dots).toContain('opacity: 0.6')
  })

  it('no celular é uma coluna alinhada à esquerda; no desktop fica centrada', () => {
    const inner = bodyOf('.contact-hero__inner')
    expect(inner).toContain('flex-direction: column')
    expect(inner).toContain('gap: var(--space-4)')
    expect(inner).toContain('padding-block: var(--space-6)')
    const wide = bodyOf('.contact-hero__inner', DESKTOP)
    expect(wide).toContain('align-items: center')
    expect(wide).toContain('justify-content: center')
    expect(wide).toContain('text-align: center')
    expect(wide).toContain('padding-block: var(--space-8)')
  })
})

describe('título', () => {
  it('é display em caixa alta, 140 px no desktop e encolhe para "conversar?" caber de 320 px para cima', () => {
    const title = bodyOf('.contact-hero__title')
    expect(title).toContain('font-family: var(--font-display)')
    expect(title).toContain('text-transform: uppercase')
    expect(title).toContain('letter-spacing: -0.04em')
    expect(title).toContain('font-size: min(8.75rem, 15vw)')
    expect(title).toContain('line-height: 0.9')
    expect(bodyOf('.contact-hero__title', DESKTOP)).toContain('line-height: 0.86')
  })

  it('cada palavra fica na sua linha', () => {
    expect(bodyOf('.contact-hero__title span')).toContain('display: block')
  })
})

describe('e-mail', () => {
  it('é mono de 22 px no celular e 36 px no desktop, sublinhado com 3 px de laranja', () => {
    const email = bodyOf('.contact-hero__email')
    expect(email).toContain('font-family: var(--font-mono)')
    expect(email).toContain('font-size: 1.375rem')
    expect(email).toContain('border-bottom: 3px solid var(--accent)')
    expect(email).toContain('align-self: flex-start')
    expect(email).toContain('overflow-wrap: anywhere')
    const wide = bodyOf('.contact-hero__email', DESKTOP)
    expect(wide).toContain('font-size: 2.25rem')
    expect(wide).toContain('align-self: center')
  })

  it('tem anel de foco de 3 px e fica laranja no hover', () => {
    expect(bodyOf('.contact-hero__email:focus-visible')).toMatch(
      /outline:\s*3px solid var\(--focus\)/,
    )
    expect(bodyOf('.contact-hero__email:hover', '@media (hover: hover)')).toContain(
      'color: var(--accent-text)',
    )
  })
})

describe('botões', () => {
  it('no celular ocupam a largura toda, um embaixo do outro; no desktop ficam lado a lado', () => {
    const actions = bodyOf('.contact-hero__actions')
    expect(actions).toContain('flex-direction: column')
    expect(actions).toContain('gap: var(--space-4)')
    expect(copyOf('.contact-copy__button')).toContain('width: 100%')
    const wide = bodyOf('.contact-hero__actions', DESKTOP)
    expect(wide).toContain('flex-direction: row')
    expect(wide).toContain('gap: var(--space-3)')
    expect(bodyOf('.contact-copy__button', DESKTOP)).toContain('width: auto')
  })

  it('sem JavaScript o de copiar fica fora da tela e da árvore de acessibilidade; com JavaScript aparece', () => {
    expect(copyOf('.contact-copy')).toContain('display: none')
    expect(copyOf('.js .contact-copy')).toContain('display: block')
  })

  it('o de copiar tem a largura do rótulo mais longo, para a fileira não andar quando o rótulo muda', () => {
    const longest = Math.max(
      ...[pt, en].flatMap((messages) =>
        [messages.Contact.Copy, messages.Contact.Copied, messages.Contact.CopyFailed].map(
          (label) => [...label].length,
        ),
      ),
    )
    const button = copyOf('.contact-copy__button')
    const match =
      /min-width:\s*calc\((\d+)ch \+ (\d+) \* var\(--ls-button\) \+ 2 \* var\(--space-4\)\)/.exec(
        button,
      )
    expect(match).not.toBeNull()
    expect(Number(match?.[1])).toBe(longest)
    expect(Number(match?.[2])).toBe(longest)
  })

  it('no repouso tem borda transparente da mesma espessura da fantasma, para não crescer quando vira aviso', () => {
    expect(copyOf('.contact-copy__button.ui-button--primary')).toContain(
      'border: var(--bw) solid transparent',
    )
  })
})

describe('status', () => {
  it('é mono de apoio com o ponto verde de 8 px; no celular em caixa alta como sobretítulo', () => {
    const status = bodyOf('.contact-hero__status')
    expect(status).toContain('font-family: var(--font-mono)')
    expect(status).toContain('color: var(--text-2)')
    expect(status).toContain('text-transform: uppercase')
    expect(bodyOf('.contact-hero__status', DESKTOP)).toContain('text-transform: none')
    const dot = bodyOf('.contact-hero__dot')
    expect(dot).toContain('width: 8px')
    expect(dot).toContain('background: var(--success)')
  })
})

describe('regras gerais', () => {
  it('reduzir movimento desliga a transição do e-mail', () => {
    const reduce = mediaBody('@media (prefers-reduced-motion: reduce)')
    expect(reduce).toContain('.contact-hero__email')
    expect(reduce).toContain('transition: none')
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    expect(copyCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })

  it('o CSS do botão de copiar vem com o próprio componente', () => {
    expect(readFileSync('src/components/copy-email/CopyEmail.tsx', 'utf8')).toContain(
      "import './copy-email.css'",
    )
  })
})
