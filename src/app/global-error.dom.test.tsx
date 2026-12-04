import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import GlobalError from './global-error'

vi.mock('@/components/layout/fonts', () => ({ fontVariableClasses: 'fontes-teste' }))

const mount = (path = '/') => {
  window.history.replaceState(null, '', path)
  const retry = vi.fn()
  render(<GlobalError error={new Error('segredo interno')} retry={retry} />, {
    container: document,
  })
  return retry
}

afterEach(() => {
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe.each([
  ['/en/sobre', 'en', en.Error, 'pt', pt.Error],
  ['/pt/sobre', 'pt', pt.Error, 'en', en.Error],
  ['/', 'en', en.Error, 'pt', pt.Error],
] as const)('global-error.tsx em %s', (path, first, main, second, other) => {
  it(`o html é ${first}, com o título nos dois idiomas`, () => {
    mount(path)
    expect(document.documentElement.getAttribute('lang')).toBe(first)
    expect(document.documentElement.getAttribute('dir')).toBe('ltr')
    expect(document.documentElement.classList.contains('fontes-teste')).toBe(true)
    expect(document.title).toBe(`${main.Heading} / ${other.Heading}`)
  })

  it(`mostra ${first} primeiro num h1 e ${second} depois num h2 marcado com lang`, () => {
    mount(path)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(main.Heading)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(other.Heading)
    const [primary, secondary] = screen.getAllByRole('region')
    expect(primary).toBe(screen.getByRole('region', { name: main.Heading }))
    expect(primary.hasAttribute('lang')).toBe(false)
    expect(secondary).toBe(screen.getByRole('region', { name: other.Heading }))
    expect(secondary.getAttribute('lang')).toBe(second)
    expect(screen.getByRole('main').getAttribute('id')).toBe('main-content')
  })

  it('cada idioma tem tentar de novo, que chama o retry, e o link para a própria Home', async () => {
    const retry = mount(path)
    for (const [region, copy, locale] of [
      [screen.getByRole('region', { name: main.Heading }), main, first],
      [screen.getByRole('region', { name: other.Heading }), other, second],
    ] as const) {
      await userEvent.click(within(region).getByRole('button', { name: copy.Retry }))
      expect(within(region).getByRole('link', { name: copy.Home }).getAttribute('href')).toBe(
        `/${locale}`,
      )
    }
    expect(retry).toHaveBeenCalledTimes(2)
  })

  it('não mostra a mensagem do erro', () => {
    mount(path)
    expect(document.body.textContent).not.toContain('segredo interno')
  })
})

describe('global-error.tsx e o tema', () => {
  it('começa escuro sem preferência salva', () => {
    mount()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('usa o tema salvo pela pessoa', () => {
    window.localStorage.setItem('pc-theme', 'light')
    mount()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})
