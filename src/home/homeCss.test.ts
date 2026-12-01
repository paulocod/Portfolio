import { describe, expect, it } from 'vitest'
import { cssBody } from '../ui/cssRules'

const DESKTOP = '@media (min-width: 1024px)'

describe('regras que seguem do CSS antigo da Home', () => {
  const hero = cssBody('src/home/hero.css')
  const contact = cssBody('src/home/home-contact.css')
  const featured = cssBody('src/home/home-featured.css')
  const section = cssBody('src/home/home-section.css')

  it('hero: título com -0,055em, entrelinha 0,84 e contorno de 3 px no desktop', () => {
    expect(hero('.hero__title')).toContain('letter-spacing: -0.055em')
    expect(hero('.hero__title', DESKTOP)).toContain('line-height: 0.84')
    expect(hero('.hero__title-outline', DESKTOP)).toContain('-webkit-text-stroke: 3px var(--text)')
  })

  it('hero: ruído a 7%, apoio de até 520 px, etiqueta em maiúsculas e ponto redondo', () => {
    expect(hero('.hero__noise')).toContain('opacity: 0.07')
    expect(hero('.hero__intro')).toContain('max-width: 520px')
    expect(hero('.hero__eyebrow')).toContain('text-transform: uppercase')
    expect(hero('.hero__eyebrow-dot')).toContain('border-radius: var(--radius-full)')
  })

  it('seção: pinta o fundo e o texto do tema', () => {
    expect(section('.home-section')).toContain('background: var(--bg)')
    expect(section('.home-section')).toContain('color: var(--text)')
  })

  it('projetos: o anel de foco da linha fica por dentro, na cor sobre o laranja', () => {
    const ring = featured('.featured__row:focus-visible')
    expect(ring).toMatch(/outline:\s*3px solid var\(--on-accent\)/)
    expect(ring).toContain('outline-offset: -6px')
  })

  it('contato: a sombra dura do botão é laranja, porque o bloco já tem a cor do texto', () => {
    expect(contact('.contact-cta .contact-cta__button')).toContain(
      'box-shadow: 4px 4px 0 var(--accent)',
    )
  })

  it('contato: o botão não tem cor de borda, porque o principal não tem borda', () => {
    expect(contact('.contact-cta .contact-cta__button')).not.toContain('border-color')
  })

  it('contato: o foco do botão contrasta com o bloco invertido', () => {
    expect(contact('.contact-cta .contact-cta__button:focus-visible')).toContain(
      'outline-color: var(--bg)',
    )
  })

  it('contato: o texto grande quebra em vez de cortar, e a coluna da ação encolhe primeiro', () => {
    expect(contact('.contact-cta__title')).toContain('overflow-wrap: anywhere')
    expect(contact('.contact-cta__copy')).toContain('min-width: 0')
    expect(contact('.contact-cta__action', DESKTOP)).toContain('flex-shrink: 8')
  })
})
