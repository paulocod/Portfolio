import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import Home from '../../app/[locale]/page'
import { visibleText } from '../../components/layout/testHtml'
import { cssBody } from '../../components/ui/cssRules'
import { en, pt } from '../../messages'
import ContactCta from '../contact/ContactCta'

const setRequestLocale = vi.hoisted(() => vi.fn())

vi.mock('next-intl/server', () => ({ setRequestLocale }))

const homes = {
  en: await Home({ params: Promise.resolve({ locale: 'en' }) }),
  pt: await Home({ params: Promise.resolve({ locale: 'pt' }) }),
}

const render = (locale: 'en' | 'pt', node = homes[locale]) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

describe('ordem da Home', () => {
  const html = render('pt')

  it.each(['pt', 'en'] as const)('fixa o idioma %s recebido nos params', async (locale) => {
    setRequestLocale.mockClear()
    await Home({ params: Promise.resolve({ locale }) })
    expect(setRequestLocale).toHaveBeenCalledExactlyOnceWith(locale)
  })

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

describe('etiquetas das seções da Home', () => {
  const EYEBROW = /<p class="(?:hero|home-head|contact-cta)__eyebrow">[\s\S]*?<\/p>/g

  it.each(['pt', 'en'] as const)(
    'em %s nenhuma traz número e todas levam a mesma etiqueta japonesa marcada',
    (locale) => {
      const eyebrows = [...render(locale).matchAll(EYEBROW)].map((match) => match[0])
      expect(eyebrows).toHaveLength(5)
      for (const eyebrow of eyebrows) {
        expect(visibleText(eyebrow)).not.toMatch(/\d/)
        expect(visibleText(eyebrow)).toMatch(/^[^·]+ · [^\s·]+$/)
        expect(eyebrow).toMatch(/<span lang="ja">[^<]+<\/span>(?:<\/span>)?<\/p>$/)
      }
      expect(
        eyebrows.map((eyebrow) => /<span lang="ja">([^<]+)<\/span>/.exec(eyebrow)?.[1]),
      ).toEqual(['表紙', '経歴', '作品', '記事', '連絡'])
    },
  )

  it('as palavras japonesas da Home são as mesmas das páginas e cabem no recorte da fonte', () => {
    const subset = readFileSync('src/lib/fonts/noto-sans-jp.txt', 'utf8')
    for (const word of ['表紙', '経歴', '作品', '記事', '連絡'])
      for (const char of word) expect(subset).toContain(char)
  })

  it('as mensagens das etiquetas não trazem número em nenhum idioma', () => {
    for (const messages of [pt, en]) {
      for (const eyebrow of [
        messages.Home.HeroEyebrow,
        messages.Home.Trajectory.Eyebrow,
        messages.Home.Featured.Eyebrow,
        messages.Home.Posts.Eyebrow,
        messages.Home.ContactEyebrow,
      ])
        expect(eyebrow).not.toMatch(/\d|—/)
    }
  })
})

describe('Vamos conversar?', () => {
  const html = render('pt', <ContactCta />)
  const links = [...html.matchAll(/<a [^>]*>[\s\S]*?<\/a>/g)].map((match) => match[0])

  it('é uma seção nomeada pelo h2, com a etiqueta sem número e o japonês marcado', () => {
    expect(html).toMatch(/^<section class="contact-cta" aria-labelledby="contact-title">/)
    expect(visibleText(/<h2[\s\S]*?<\/h2>/.exec(html)?.[0] ?? '')).toBe('Vamos conversar?')
    expect(visibleText(/<p class="contact-cta__eyebrow">[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Contato · 連絡',
    )
  })

  it('mostra o e-mail como link mailto, alvo do botão de copiar', () => {
    expect(html).toMatch(
      /<a class="contact-cta__email" href="mailto:[^"]+"><span id="home-contact-email">[^<]+@/,
    )
  })

  it('o botão de copiar é o CopyEmail da página de Contato', () => {
    expect(html).toContain('class="contact-copy"')
    expect(visibleText(/<span class="contact-copy">[\s\S]*?<\/button>/.exec(html)?.[0] ?? '')).toBe(
      'Copiar e-mail',
    )
  })

  it('LinkedIn e GitHub abrem em nova aba, como botões secundários', () => {
    const social = links.filter((link) => link.includes('target="_blank"'))
    expect(social.map((link) => visibleText(link))).toEqual([
      'LinkedIn (abre em nova aba)',
      'GitHub (abre em nova aba)',
    ])
    for (const link of social) {
      expect(link).toContain('ui-button ui-button--secondary')
      expect(link).toContain('rel="noopener noreferrer"')
    }
  })

  it('termina com o prazo de resposta e o ponto verde decorativo', () => {
    expect(visibleText(/<p class="contact-cta__status">[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Resposta em até 2 dias úteis',
    )
    expect(html).toMatch(/class="contact-cta__dot" aria-hidden="true"/)
    expect(render('en', <ContactCta />)).toContain('Reply within 2 business days')
  })
})

describe('estilo do "Vamos conversar?"', () => {
  const PATH = 'src/features/contact/contact-cta.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')

  it('fundo elevado com pontilhado, conteúdo centralizado', () => {
    expect(body('.contact-cta')).toContain('background: var(--elevated)')
    expect(body('.contact-cta__dots')).toContain(
      'radial-gradient(circle, var(--divider) 1px, transparent 1.5px)',
    )
    expect(body('.contact-cta__inner', '@media (min-width: 1024px)')).toContain(
      'align-items: center',
    )
  })

  it('o e-mail é mono, sublinhado em laranja de 3 px', () => {
    const email = body('.contact-cta__email')
    expect(email).toContain('font-family: var(--font-mono)')
    expect(email).toContain('border-bottom: 3px solid var(--accent)')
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
    expect(loose).not.toContain('src/features/home/')
  })
})
