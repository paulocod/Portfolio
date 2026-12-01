import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import HomeMarquee from './HomeMarquee'

const CSS = 'src/home/home-marquee.css'
const body = cssBody(CSS)
const css = readFileSync(CSS, 'utf8')

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <HomeMarquee />
    </NextIntlClientProvider>,
  )

const copies = (html: string) =>
  html
    .split('<span class="home-marquee__text">')
    .slice(1)
    .map((part) => visibleText(part))

describe('faixa de palavras', () => {
  const html = render('pt')

  it('é decorativa para leitores de tela', () => {
    expect(html).toMatch(/^<div class="home-marquee" aria-hidden="true">/)
  })

  it('traz as áreas separadas por ✕, com Nuvem e IoT só no contorno', () => {
    const outlined = [...html.matchAll(/<span class="home-marquee__outline">([^<]*)<\/span>/g)].map(
      (match) => match[1],
    )
    expect(outlined).toEqual(['Nuvem', 'IoT', 'Nuvem', 'IoT'])
    expect(copies(html)[0]).toBe('Serviços ✕ Nuvem ✕ Backend ✕ IoT ✕ Liderança ✕')
    expect(html.match(/<span class="home-marquee__cross">✕<\/span>/g)).toHaveLength(10)
  })

  it('repete o texto uma vez, para a rolagem emendar sem vão', () => {
    expect(copies(html)).toHaveLength(2)
    expect(copies(html)[0]).toBe(copies(html)[1])
    expect(html).toContain('<div class="home-marquee__track">')
  })

  it('em inglês, Cloud e IoT ficam no contorno', () => {
    const english = render('en')
    const outlined = [
      ...english.matchAll(/<span class="home-marquee__outline">([^<]*)<\/span>/g),
    ].map((match) => match[1])
    expect(outlined).toEqual(['Cloud', 'IoT', 'Cloud', 'IoT'])
    expect(copies(english)[0]).toBe('Services ✕ Cloud ✕ Backend ✕ IoT ✕ Leadership ✕')
  })
})

describe('estilo da faixa', () => {
  it('pinta o fundo elevado e o texto do tema, com borda de baixo e sem quebrar linha', () => {
    const band = body('.home-marquee')
    expect(band).toContain('background: var(--elevated)')
    expect(band).toContain('color: var(--text)')
    expect(band).toMatch(/border-bottom:\s*var\(--bw\) solid var\(--divider\)/)
    expect(band).toContain('overflow: hidden')
    expect(band).toContain('white-space: nowrap')
  })

  it('a altura vai de 64 a 96 px pela escala de espaço', () => {
    expect(body('.home-marquee')).toContain('height: var(--space-7)')
    expect(body('.home-marquee', '@media (min-width: 1024px)')).toContain('height: var(--space-8)')
  })

  it('as palavras ficam separadas por espaço da escala e o contorno tem 2 px', () => {
    expect(body('.home-marquee__text')).toContain('gap: var(--space-4)')
    expect(body('.home-marquee__text', '@media (min-width: 1024px)')).toContain(
      'gap: var(--space-5)',
    )
    expect(body('.home-marquee__outline')).toContain('-webkit-text-stroke: var(--bw) var(--text)')
  })

  it('o contorno é transparente com traço na cor do texto, e o × usa o laranja legível', () => {
    const outline = body('.home-marquee__outline')
    expect(outline).toContain('color: transparent')
    expect(outline).toMatch(/-webkit-text-stroke:\s*\S+ var\(--text\)/)
    expect(body('.home-marquee__cross')).toContain('color: var(--accent-text)')
  })

  it('a trilha anda para a esquerda em laço, metade da largura por volta', () => {
    expect(body('.home-marquee__track')).toMatch(/animation:\s*home-marquee \d+s linear infinite/)
    expect(css).toMatch(
      /@keyframes home-marquee\s*\{[^}]*to\s*\{\s*transform:\s*translateX\(-50%\)/,
    )
  })

  it('para com reduzir movimento do sistema e com o botão de pausa do site', () => {
    expect(body('.home-marquee__track', '@media (prefers-reduced-motion: reduce)')).toContain(
      'animation: none',
    )
    expect(body('html[data-motion="reduced"] .home-marquee__track')).toContain('animation: none')
  })

  it('só usa tokens, sem cor nem espaço solto', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    expect(css).not.toMatch(/(?:padding|margin|gap)[^;]*\b\d+px/)
  })
})
