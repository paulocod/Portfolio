import { act, isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getRoles, type Role } from '@/lib/content/roles'
import { en, pt } from '@/messages'
import Trajectory from './Trajectory'

const wrap = (locale: 'en' | 'pt', node: ReactNode) => (
  <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
    {node}
  </NextIntlClientProvider>
)

const render = (locale: 'en' | 'pt' = 'pt', roles?: readonly Role[]) =>
  mount(wrap(locale, <Trajectory roles={roles} />))

const section = (name = 'Trajetória') => screen.getByRole('region', { name })

const stops = () => within(section()).getAllByRole('listitem')

const track = () => section().querySelector('[data-state]') as HTMLElement

const fields = (stop: HTMLElement) =>
  [...stop.children].filter((child) => !isInaccessible(child)).map((child) => child.textContent)

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        watcher.callback = callback
      }
      observe() {}
      unobserve(element: Element) {
        watcher.unobserved.push(element)
      }
      disconnect() {}
      takeRecords() {
        return []
      }
    },
  )
})

describe('trajetória na Home', () => {
  it('é uma seção nomeada pelo seu h2', () => {
    render()
    const heading = within(section()).getByRole('heading', { level: 2 })
    expect(heading.textContent).toBe('Trajetória')
    expect(section().getAttribute('aria-labelledby')).toBe(heading.id)
    expect(within(section()).getAllByRole('heading')).toHaveLength(1)
  })

  it('as quatro paradas vêm do modelo de conteúdo, na ordem dos cargos, com a atual primeiro e sem o resultado em uma linha', () => {
    render()
    const roles = getRoles('pt').slice(0, 4)
    const list = within(section()).getByRole('list')
    expect(list.tagName).toBe('OL')
    const items = stops()
    expect(items).toHaveLength(4)
    items.forEach((stop, index) => {
      const role = roles[index]
      const [, company, title] = fields(stop)
      expect(company).toBe(role.company)
      expect(title).toBe(role.shortTitle)
      expect(stop.textContent).not.toContain(role.headline)
    })
    expect(fields(items[0])[0]).toBe(`${roles[0].start} — hoje`)
    expect(fields(items[1])[0]).toBe(`${roles[1].start} — ${roles[1].end}`)
  })

  it('o link leva à página de experiência do idioma', () => {
    render()
    const link = within(section()).getByRole('link', { name: 'Ver detalhes', hidden: true })
    expect(link.getAttribute('href')).toBe('/pt/experiencia')
  })

  it('em inglês o link vai para /en', () => {
    render('en')
    const link = within(section(en.Home.Trajectory.Title)).getByRole('link', {
      name: 'See details',
      hidden: true,
    })
    expect(link.getAttribute('href')).toBe('/en/experiencia')
  })
})

const watcher: { callback: IntersectionObserverCallback; unobserved: Element[] } = {
  callback: () => undefined,
  unobserved: [],
}

describe('trilha', () => {
  it('nasce pendente no servidor e leva o número de paradas para o CSS', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(wrap('pt', <Trajectory />))
    const server = host.querySelector('[data-state]') as HTMLElement
    expect(server.dataset.state).toBe('pending')
    expect(server.style.getPropertyValue('--stops')).toBe('4')
  })

  it('no navegador fica armada até entrar na tela', () => {
    render()
    expect(track().dataset.state).toBe('armed')
    expect(track().style.getPropertyValue('--stops')).toBe('4')
  })

  it('ao entrar na tela é mostrada, e o elemento deixa de ser observado', () => {
    render()
    expect(track().dataset.state).toBe('armed')
    const element = track()
    const entry = (isIntersecting: boolean) =>
      [{ isIntersecting, target: element }] as unknown as IntersectionObserverEntry[]
    act(() => {
      watcher.callback(entry(false), {} as IntersectionObserver)
    })
    expect(track().dataset.state).toBe('armed')
    act(() => {
      watcher.callback(entry(true), {} as IntersectionObserver)
    })
    expect(track().dataset.state).toBe('shown')
    expect(watcher.unobserved).toContain(element)
  })
})
