import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/home/hero-story.css', 'utf8')

const MEDIA = '@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)'

const bodyOf = (selector: string, source: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')

const GUARD = 'html:not([data-motion="reduced"]) '

const base = css.split('@media')[0]

const pinned = css.split(MEDIA)[1] ?? ''

describe('trecho preso do hero', () => {
  it('fora do desktop sem reduzir movimento as seções ficam empilhadas, sem trilho', () => {
    expect(css).toContain(MEDIA)
    expect(bodyOf('.hero-story__track', base)).toContain('display: none')
    expect(bodyOf('.hero-story .hero', base)).toBe('')
  })

  it('no desktop o hero fica preso no topo e o trilho tem 100% da altura da tela', () => {
    expect(bodyOf(`${GUARD}.hero-story .hero`, pinned)).toMatch(/position:\s*sticky/)
    expect(bodyOf(`${GUARD}.hero-story .hero`, pinned)).toMatch(/top:\s*0/)
    expect(bodyOf(`${GUARD}.hero-story__track`, pinned)).toContain('display: block')
    expect(bodyOf(`${GUARD}.hero-story__track`, pinned)).toContain('height: 100svh')
  })

  it('o hero preso ocupa 100% da altura da tela e o invólucro pinta o fundo do tema, sem vão escuro', () => {
    expect(bodyOf(`${GUARD}.hero-story .hero`, pinned)).toContain('min-height: 100svh')
    expect(bodyOf(`${GUARD}.hero-story`, pinned)).toContain('background: var(--bg)')
  })

  it('o título sobe com a variável de scroll e só no trecho preso', () => {
    expect(bodyOf(`${GUARD}.hero-story .hero__title`, pinned)).toMatch(
      /transform:\s*translateY\(calc\(var\(--story,\s*0\)\s*\*\s*-120px\)\)/,
    )
    expect(bodyOf('.hero-story .hero__title', base)).toBe('')
  })

  it('o título anima por transform, sem mexer em layout', () => {
    expect(bodyOf(`${GUARD}.hero-story .hero__title`, pinned)).toContain('will-change: transform')
  })

  it('a história termina na faixa: ela passa por cima do hero preso, com fundo opaco', () => {
    const band = bodyOf(`${GUARD}.hero-story .home-marquee`, pinned)
    expect(band).toContain('position: relative')
    expect(band).toMatch(/z-index:\s*1\b/)
    expect(bodyOf('.home-marquee', base)).toBe('')
  })

  it('a cena preso fica no pé do hero, para o sol se pôr atrás da faixa', () => {
    const scene = bodyOf(`${GUARD}.hero-story .hero__scene`, pinned)
    expect(scene).toContain('top: auto')
    expect(scene).toContain('bottom: 0')
  })

  it('só usa tokens e variáveis, sem cor fixa', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
