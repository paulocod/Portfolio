import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Home from '../app/[locale]/page'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import ContactCta from './ContactCta'

const render = (locale: 'en' | 'pt', node = <Home />) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

describe('ordem da Home', () => {
  const html = render('pt')

  it('hero, faixa de palavras, trajetória, projetos, posts e "Vamos conversar?", nessa ordem', () => {
    const order = [
      'aria-labelledby="hero-title"',
      'class="home-marquee"',
      'aria-labelledby="trajectory-title"',
      'aria-labelledby="featured-title"',
      'aria-labelledby="posts-title"',
      'aria-labelledby="contact-title"',
    ]
    const positions = order.map((marker) => html.indexOf(marker))
    for (const position of positions) expect(position).toBeGreaterThan(-1)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })

  it('um h1 no hero e um h2 por seção, sem "O que eu faço"', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html.match(/<h2[\s>]/g)).toHaveLength(4)
    expect(html).not.toContain('specialt')
    expect(pt.Home).not.toHaveProperty('Specialties')
  })
})

describe('Vamos conversar?', () => {
  const html = render('pt', <ContactCta />)

  it('um só botão, o principal do componente base, que leva ao contato', () => {
    const links = [...html.matchAll(/<a [^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0])
    expect(links).toHaveLength(1)
    expect(links[0]).toContain('href="/pt/contato"')
    expect(links[0]).toContain('class="ui-button ui-button--primary contact-cta__button"')
    expect(visibleText(links[0])).toBe('Escrever →')
  })

  it('o e-mail aparece como texto, a etiqueta 連絡 marcada e o sol decorativo', () => {
    expect(html).not.toContain('mailto:')
    expect(visibleText(html)).toContain('resposta em até 2 dias úteis')
    expect(html).toMatch(/<span lang="ja">連絡<\/span>/)
    expect(html).toMatch(/<svg class="contact-cta__sun"[^>]*aria-hidden="true"/)
  })

  it('em inglês leva a /en/contato', () => {
    expect(render('en', <ContactCta />)).toContain('href="/en/contato"')
  })
})

describe('estilo do "Vamos conversar?"', () => {
  const PATH = 'src/home/home-contact.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')

  it('é um bloco invertido, com o texto secundário misturado do tema', () => {
    expect(body('.contact-cta')).toContain('background: var(--text)')
    expect(body('.contact-cta')).toContain('color: var(--bg)')
    expect(body('.contact-cta__note')).toContain('color-mix(in srgb, var(--bg) 72%, var(--text))')
  })

  it('o botão só ganha altura e, no mobile, a largura toda', () => {
    expect(body('.contact-cta .contact-cta__button')).toContain('min-height: 56px')
    expect(body('.contact-cta .contact-cta__button')).toContain('width: 100%')
  })

  it('o sol fica na coluna da ação, atrás do botão, e só aparece a partir de 1280 px', () => {
    const html = render('pt', <ContactCta />)
    expect(html).toMatch(/<div class="contact-cta__action"><svg class="contact-cta__sun"/)
    expect(body('.contact-cta__sun')).toContain('display: none')
    expect(body('.contact-cta__action')).toContain('position: relative')
    const sun = body('.contact-cta__sun', '@media (min-width: 1280px)')
    expect(sun).toContain('display: block')
    expect(sun).toContain('position: absolute')
    expect(sun).toContain('z-index: 0')
    expect(sun).toContain('right: calc(-1 * var(--space-2))')
    expect(sun).toContain('top: calc(-1 * var(--space-9))')
    expect(sun).toContain('fill: var(--accent)')
  })

  it('o botão fica sobre o sol com fundo e texto do tema, para não sumir laranja sobre laranja', () => {
    const button = body('.contact-cta .contact-cta__button')
    expect(button).toContain('position: relative')
    expect(button).toContain('z-index: 1')
    expect(button).toContain('border-color: var(--bg)')
    expect(button).toContain('background: var(--bg)')
    expect(button).toContain('color: var(--text)')
  })

  it('só usa tokens e a escala de espaço', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})

describe('legado', () => {
  it('o CSS antigo das seções saiu do repositório e das listas de legado', () => {
    const loose = readFileSync('src/styles/noLooseSpacing.test.ts', 'utf8')
    expect(loose).not.toContain('src/home/')
  })
})
