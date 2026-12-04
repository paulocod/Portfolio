import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { cssBody } from '../../components/ui/cssRules'
import { getRoles } from '../../lib/content/roles'
import { en, pt } from '../../messages'
import Trajectory from './Trajectory'

const render = (locale: 'en' | 'pt', roles?: ReturnType<typeof getRoles>) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <Trajectory roles={roles} />
    </NextIntlClientProvider>,
  )

const stops = (html: string) =>
  [...html.matchAll(/<li class="(trajectory__stop[^"]*)">([\s\S]*?)<\/li>/g)].map((match) => ({
    className: match[1],
    html: match[2],
  }))

const field = (html: string, name: string) =>
  visibleText(
    new RegExp(`<span class="trajectory__${name}">([\\s\\S]*?)</span>`).exec(html)?.[1] ?? '',
  )

describe('trajetória na Home', () => {
  const html = render('pt')

  it('é uma seção nomeada pelo seu h2', () => {
    expect(html).toMatch(
      /^<section class="home-section trajectory" aria-labelledby="trajectory-title">/,
    )
    expect(html).toMatch(/<h2 id="trajectory-title"[^>]*>Trajetória<\/h2>/)
  })

  it('as quatro paradas vêm do modelo de conteúdo, na ordem dos cargos, com a atual primeiro e sem o resultado em uma linha', () => {
    const roles = getRoles('pt').slice(0, 4)
    const list = stops(html)
    expect(list).toHaveLength(4)
    list.forEach((stop, index) => {
      const role = roles[index]
      expect(field(stop.html, 'company')).toBe(role.company)
      expect(field(stop.html, 'role')).toBe(role.shortTitle)
      expect(stop.html).not.toContain('trajectory__headline')
      expect(visibleText(stop.html)).not.toContain(role.headline)
      expect(stop.className.includes('trajectory__stop--current')).toBe(role.current)
    })
    expect(field(list[0].html, 'when')).toBe(`${roles[0].start} — hoje`)
    expect(field(list[1].html, 'when')).toBe(`${roles[1].start} — ${roles[1].end}`)
  })

  it('em inglês, os cargos e o "hoje" vêm traduzidos', () => {
    const roles = getRoles('en')
    const list = stops(render('en'))
    expect(field(list[0].html, 'company')).toBe(roles[0].company)
    expect(field(list[0].html, 'when')).toBe(`${roles[0].start} — now`)
  })

  it('a linha e o preenchimento são decorativos e cada parada tem um ponto decorativo', () => {
    expect(html).toContain(
      '<span class="trajectory__line trajectory__rail" aria-hidden="true"></span>',
    )
    expect(html).toContain(
      '<span class="trajectory__line trajectory__fill" aria-hidden="true"></span>',
    )
    expect(html.match(/<span class="trajectory__dot" aria-hidden="true"><\/span>/g)).toHaveLength(4)
  })

  it('a etiqueta nomeia a página de experiência, sem número, com o japonês marcado', () => {
    expect(visibleText(/<p class="home-head__eyebrow">[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Experiência · 経歴',
    )
    expect(html).toMatch(/<span lang="ja">経歴<\/span>/)
  })

  it('o link leva à página de experiência do idioma', () => {
    expect(html).toMatch(/<a [^>]*href="\/pt\/experiencia"[^>]*>[\s\S]*?Ver detalhes/)
    expect(render('en')).toMatch(/<a [^>]*href="\/en\/experiencia"[^>]*>[\s\S]*?See details/)
  })

  it('a trilha nasce pendente no servidor e leva o número de paradas para o CSS', () => {
    expect(html).toMatch(/<div class="trajectory__track" style="--stops:4" data-state="pending">/)
    const three = render('pt', getRoles('pt').slice(0, 3))
    expect(three).toContain('style="--stops:3"')
    expect(stops(three)).toHaveLength(3)
  })

  it('não guarda mais as paradas nas mensagens', () => {
    expect(JSON.stringify(pt.Home)).not.toContain('Stops')
    expect(JSON.stringify(en.Home)).not.toContain('Stops')
  })
})

describe('estilo da trajetória', () => {
  const body = cssBody('src/features/home/home-trajectory.css')
  const css = readFileSync('src/features/home/home-trajectory.css', 'utf8')
  const DESKTOP = '@media (min-width: 1024px)'

  it('uma coluna no celular e uma por parada a partir de 1024', () => {
    expect(body('.trajectory__list')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(body('.trajectory__list', DESKTOP)).toContain(
      'grid-template-columns: repeat(var(--stops), minmax(0, 1fr))',
    )
  })

  it('o ponto tem 22 px e o centro dele fica sobre a linha de 2 px', () => {
    expect(body('.trajectory__track')).toContain('--dot: 22px')
    const dot = body('.trajectory__dot')
    expect(dot).toContain('width: var(--dot)')
    expect(dot).toContain('height: var(--dot)')
    const rail = body('.trajectory__line')
    expect(rail).toContain('top: calc(var(--dot) / 2)')
    expect(rail).toContain('left: calc(var(--dot) / 2 - var(--bw) / 2)')
    expect(rail).toContain('width: var(--bw)')
    const wide = body('.trajectory__line', DESKTOP)
    expect(wide).toContain('top: calc(var(--dot) / 2 - var(--bw) / 2)')
    expect(wide).toContain('left: calc(var(--dot) / 2)')
    expect(wide).toContain('height: var(--bw)')
  })

  it('a linha para no centro do último ponto', () => {
    expect(body('.trajectory__stop:last-child::after')).toContain('background: var(--bg)')
  })

  it('a parada atual tem o ponto laranja cheio com anel; as outras são vazadas', () => {
    expect(body('.trajectory__dot')).toMatch(/border:\s*var\(--bw\) solid var\(--border\)/)
    expect(body('.trajectory__dot')).toContain('background: var(--bg)')
    const current = body('.trajectory__stop--current .trajectory__dot')
    expect(current).toContain('border-color: var(--accent)')
    expect(current).toContain('background: var(--accent)')
    expect(current).toMatch(/box-shadow:\s*0 0 0 4px var\(--bg\),\s*0 0 0 6px var\(--accent\)/)
  })

  it('sem JavaScript a linha já vem cheia, sem animação', () => {
    const fill = body('.trajectory__fill')
    expect(fill).toContain('linear-gradient(180deg, var(--accent) 0%, var(--accent-clear) 75%)')
    expect(fill).not.toContain('animation')
    expect(fill).not.toContain('scale')
  })

  it('com JavaScript a linha espera vazia até a trilha entrar na tela, com rede de segurança', () => {
    const waiting = body('.js .trajectory__track[data-state="pending"] .trajectory__fill')
    expect(waiting).toContain('transform: scaleY(0)')
    expect(waiting).toContain('animation: trajectory-failsafe 0s 3s forwards')
    expect(body('.trajectory__track[data-state="armed"] .trajectory__fill')).toContain(
      'transform: scaleY(0)',
    )
    expect(
      body('.js .trajectory__track[data-state="pending"] .trajectory__fill', DESKTOP),
    ).toContain('transform: scaleX(0)')
    expect(body('.trajectory__track[data-state="armed"] .trajectory__fill', DESKTOP)).toContain(
      'transform: scaleX(0)',
    )
  })

  it('ao entrar na tela o laranja some em 75% e cresce em 1800 ms a partir do primeiro ponto', () => {
    const shown = body('.trajectory__track[data-state="shown"] .trajectory__fill')
    expect(shown).toContain(
      'animation: trajectory-fill-y 1800ms cubic-bezier(0.2, 0.7, 0.2, 1) 250ms both',
    )
    expect(body('.trajectory__fill', DESKTOP)).toContain(
      'linear-gradient(90deg, var(--accent) 0%, var(--accent-clear) 75%)',
    )
    expect(body('.trajectory__track[data-state="shown"] .trajectory__fill', DESKTOP)).toContain(
      'animation-name: trajectory-fill-x',
    )
    expect(css).toMatch(/@keyframes trajectory-fill-x\s*\{\s*from\s*\{\s*transform:\s*scaleX\(0\)/)
    expect(css).toMatch(/@keyframes trajectory-fill-y\s*\{\s*from\s*\{\s*transform:\s*scaleY\(0\)/)
  })

  it('com reduzir movimento do sistema ou a pausa do site a linha fica cheia e parada', () => {
    const system = body(
      '.js .trajectory__track[data-state] .trajectory__fill',
      '@media (prefers-reduced-motion: reduce)',
    )
    expect(system).toContain('animation: none')
    expect(system).toContain('transform: none')
    const site = body(
      'html[data-motion="reduced"] .trajectory__track[data-state] .trajectory__fill',
    )
    expect(site).toContain('animation: none')
    expect(site).toContain('transform: none')
  })

  it('só usa tokens, com espaço da escala', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})

describe('cabeçalho de seção da Home', () => {
  const body = cssBody('src/components/section-head/section-head.css')

  it('título em display, maiúsculas, e no desktop o título à esquerda e a etiqueta à direita', () => {
    const title = body('.home-head__title')
    expect(title).toContain('font-family: var(--font-display)')
    expect(title).toContain('font-size: var(--fs-h1)')
    expect(title).toContain('text-transform: uppercase')
    const wide = body('.home-head', '@media (min-width: 1024px)')
    expect(wide).toContain('flex-direction: row')
    expect(wide).toContain('justify-content: space-between')
  })

  it('no celular a etiqueta e o link do cabeçalho ficam escondidos, como no design', () => {
    expect(body('.home-head__aside')).toContain('display: none')
    expect(body('.home-head__aside', '@media (min-width: 1024px)')).toContain('display: flex')
  })

  it('o link tem 44 px de alvo e o sublinhado laranja', () => {
    expect(body('.home-head__link')).toContain('min-height: 44px')
    expect(body('.home-head__link-text')).toMatch(
      /border-bottom:\s*var\(--bw\) solid var\(--accent\)/,
    )
    expect(body('.home-head__link:focus-visible')).toMatch(/outline:\s*3px solid var\(--focus\)/)
  })
})
