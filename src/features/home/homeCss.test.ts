import { describe, expect, it } from 'vitest'
import { cssBody } from '../../components/ui/cssRules'

const DESKTOP = '@media (min-width: 1024px)'

describe('regras que seguem do CSS antigo da Home', () => {
  const hero = cssBody('src/features/home/hero.css')
  const section = cssBody('src/components/section-head/section-head.css')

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
})

describe('alvo de toque do e-mail no convite final', () => {
  it('no toque o link do e-mail tem 44 px de altura', () => {
    const contact = cssBody('src/features/contact/contact-cta.css')
    expect(contact('.contact-cta__email', '@media (pointer: coarse)')).toContain('min-height: 44px')
  })
})
