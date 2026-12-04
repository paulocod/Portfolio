import { isInaccessible, render as mount } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import HomeMarquee, { MARQUEE_SETS } from './HomeMarquee'

const render = (locale: 'en' | 'pt') =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <HomeMarquee />
    </NextIntlClientProvider>,
  )

const band = (container: HTMLElement) => container.firstElementChild as HTMLElement

const sets = (container: HTMLElement) => [
  ...(band(container).firstElementChild as HTMLElement).children,
]

const outlined = (set: Element) =>
  [...set.children]
    .filter((word) => word.textContent !== '✕' && word.className !== '')
    .map((word) => word.textContent)

const words = (set: Element) =>
  [...set.children].filter((word) => word.textContent !== '✕').map((word) => word.textContent)

describe('faixa de palavras', () => {
  it('é decorativa para leitores de tela, por inteiro', () => {
    const { container } = render('pt')
    expect(band(container).getAttribute('aria-hidden')).toBe('true')
    for (const node of band(container).querySelectorAll('*'))
      expect(isInaccessible(node)).toBe(true)
  })

  it('traz as áreas separadas por ✕, com Nuvem e IoT só no contorno', () => {
    const { container } = render('pt')
    const [first] = sets(container)
    expect(first.textContent).toBe('Serviços ✕ Nuvem ✕ Backend ✕ IoT ✕ Liderança ✕ ')
    expect(words(first)).toEqual(['Serviços', 'Nuvem', 'Backend', 'IoT', 'Liderança'])
    expect(outlined(first)).toEqual(['Nuvem', 'IoT'])
    const outline = [...first.children].find((word) => word.textContent === 'Nuvem') as Element
    const plain = [...first.children].find((word) => word.textContent === 'Serviços') as Element
    expect(outline.className).not.toBe(plain.className)
    expect(
      [...container.querySelectorAll('span')].filter((node) => node.textContent === '✕'),
    ).toHaveLength(5 * MARQUEE_SETS)
  })

  it('repete o conjunto o bastante para cobrir uma tela de 4K: fora o que sai, sobram quatro conjuntos', () => {
    const { container } = render('pt')
    expect(MARQUEE_SETS).toBe(5)
    const all = sets(container)
    expect(all).toHaveLength(MARQUEE_SETS)
    for (const set of all) {
      expect(set.textContent).toBe(all[0].textContent)
      expect(outlined(set)).toEqual(['Nuvem', 'IoT'])
    }
  })

  it('em inglês, Cloud e IoT ficam no contorno', () => {
    const { container } = render('en')
    const [first] = sets(container)
    expect(first.textContent).toBe('Services ✕ Cloud ✕ Backend ✕ IoT ✕ Leadership ✕ ')
    expect(outlined(first)).toEqual(['Cloud', 'IoT'])
  })

  it('a faixa não quebra linha e corta o que sobra', () => {
    const { container } = render('pt')
    const style = getComputedStyle(band(container))
    expect(style.whiteSpace).toBe('nowrap')
    expect(style.overflow).toBe('hidden')
  })
})
