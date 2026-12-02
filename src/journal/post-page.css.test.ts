import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../ui/cssRules'

const css = cssBody('src/journal/post-page.css')

const DESKTOP = '@media (min-width: 1024px)'
const REDUCED = '@media (prefers-reduced-motion: reduce)'

describe('estilo da página do post', () => {
  it('coluna de texto de 740 px e lateral de 340 px no desktop', () => {
    for (const part of ['.post-body', '.post-cta', '.post-neighbors', '.post-page__label'])
      expect(css(part)).toContain('max-width: var(--measure-reading)')
    expect(css('.post-page__layout', DESKTOP)).toContain(
      'grid-template-columns: minmax(0, 1fr) 340px',
    )
  })

  it('a lateral é fixa ao rolar, longe do topo da janela', () => {
    const side = css('.post-page__side', DESKTOP)
    expect(side).toContain('position: sticky')
    expect(side).toMatch(/top: var\(--space-(6|7|8)\)/)
  })

  it('no celular a lateral some e as cópias no fluxo do texto aparecem, sem reordenar por CSS', () => {
    expect(css('.post-page__side')).toContain('display: none')
    expect(css('.post-page__side', DESKTOP)).toContain('display: flex')
    expect(css('.post-page__inline', DESKTOP)).toContain('display: none')
    expect(css('.post-toc', DESKTOP)).toContain('display: flex')
    expect(readFileSync('src/journal/post-page.css', 'utf8')).not.toMatch(
      /\border:|display: contents/,
    )
  })

  it('o título de cada link citado fica no texto corrido, sem caixa alta nem cor de destaque', () => {
    const title = css('.post-links__title')
    expect(title).toContain('color: var(--text)')
    expect(title).not.toContain('text-transform')
    expect(css('.post-links__link:hover .post-links__title', '@media (hover: hover)')).toContain(
      'color: var(--accent-text)',
    )
  })

  it('a figura reserva a moldura e mostra o texto alternativo por baixo da imagem', () => {
    expect(css('.post-figure__frame')).toContain('position: relative')
    expect(css('.post-figure__img')).toContain('position: absolute')
    expect(css('.post-figure__fallback')).toContain('place-items: center')
    expect(css('.post-figure__img')).toContain('background: var(--surface)')
  })

  it('o player tem proporção 16:9 e o iframe ocupa a moldura', () => {
    expect(css('.post-video')).toContain('aspect-ratio: 16 / 9')
    expect(css('.post-video__frame')).toContain('inset: 0')
    expect(css('.post-video__badge', DESKTOP)).toMatch(/background: var\(--(bg|surface)\)/)
  })

  it('sem movimento no hover com movimento reduzido ou pausado', () => {
    expect(css('.post-video__play', REDUCED)).toContain('transition: none')
    expect(css('html[data-motion="reduced"] .post-video__play')).toContain('transition: none')
  })
})

describe('texto ampliado nos links do post', () => {
  it('o domínio encolhe e quebra em vez de empurrar a linha para fora', () => {
    const host = css('.post-links__host')
    expect(host).not.toContain('white-space: nowrap')
    expect(host).not.toContain('flex: none')
    expect(host).toContain('min-width: 0')
  })
})

describe('tempo dos capítulos com fonte ampliada', () => {
  it('a coluna do tempo acompanha o texto e o tempo não quebra no meio', () => {
    expect(css('.post-chapters__link')).toContain('grid-template-columns: auto minmax(0, 1fr)')
    expect(css('.post-chapters__time')).toContain('white-space: nowrap')
  })
})

describe('data, autor e tempo', () => {
  it('a data fica acima, e o tempo de leitura na linha do autor, à direita dele, quebrando para baixo se não couber', () => {
    const meta = css('.post-page__meta')
    expect(meta).toContain('flex-direction: column')
    expect(meta).toContain('align-items: flex-start')
    const desktop = css('.post-page__meta', DESKTOP)
    expect(desktop).not.toContain('flex-direction: row')
    expect(desktop).not.toContain('justify-content: space-between')
    const byline = css('.post-page__byline')
    expect(byline).toContain('display: flex')
    expect(byline).not.toContain('flex-direction: column')
    expect(byline).toContain('flex-wrap: wrap')
    expect(byline).toContain('align-items: center')
    expect(byline).toContain('gap: var(--space-2) var(--space-3)')
  })
})
