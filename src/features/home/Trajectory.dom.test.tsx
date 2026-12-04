import { act, isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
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

  it('só a parada atual se distingue das outras', () => {
    const roles = getRoles('pt').slice(0, 4)
    render()
    const items = stops()
    const current = roles.findIndex((role) => role.current)
    expect(current).toBeGreaterThanOrEqual(0)
    items.forEach((stop, index) => {
      const same = stop.className === items[(current + 1) % items.length].className
      expect(same, String(index)).toBe(index !== current)
    })
    expect(items[current].className).not.toBe(items[(current + 1) % items.length].className)
  })

  it('uma parada passada com o mesmo cargo atual mostra o ano de fim, sem "hoje"', () => {
    const [first, ...rest] = getRoles('pt')
    render('pt', [{ ...first, current: false, end: '2030' }, ...rest])
    expect(fields(stops()[0])[0]).toBe(`${first.start} — 2030`)
    const classes = new Set(stops().map((stop) => stop.className))
    expect(classes.size).toBe(1)
  })

  it('em inglês, os cargos e o "hoje" vêm traduzidos', () => {
    render('en')
    const roles = getRoles('en')
    const [when, company] = fields(
      within(section(en.Home.Trajectory.Title)).getAllByRole('listitem')[0],
    )
    expect(company).toBe(roles[0].company)
    expect(when).toBe(`${roles[0].start} — now`)
  })

  it('a linha e o preenchimento são decorativos e cada parada tem um ponto decorativo', () => {
    render()
    const lines = [...track().children].filter((child) => child.tagName === 'SPAN')
    expect(lines).toHaveLength(2)
    for (const line of lines) expect(isInaccessible(line)).toBe(true)
    for (const stop of stops()) {
      const dot = stop.firstElementChild as HTMLElement
      expect(dot.textContent).toBe('')
      expect(isInaccessible(dot)).toBe(true)
    }
  })

  it('a etiqueta nomeia a página de experiência, sem número, com o japonês marcado', () => {
    render()
    const jp = within(section()).getByText('経歴')
    expect(jp.getAttribute('lang')).toBe('ja')
    expect(jp.parentElement?.textContent).toBe('Experiência · 経歴')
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

  it('não guarda mais as paradas nas mensagens', () => {
    expect(JSON.stringify(pt.Home)).not.toContain('Stops')
    expect(JSON.stringify(en.Home)).not.toContain('Stops')
  })
})

describe('trilha', () => {
  it('nasce pendente no servidor e leva o número de paradas para o CSS', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(wrap('pt', <Trajectory />))
    const server = host.querySelector('[data-state]') as HTMLElement
    expect(server.dataset.state).toBe('pending')
    expect(server.style.getPropertyValue('--stops')).toBe('4')
  })

  it('com três cargos leva três paradas e --stops 3', () => {
    render('pt', getRoles('pt').slice(0, 3))
    expect(stops()).toHaveLength(3)
    expect(track().style.getPropertyValue('--stops')).toBe('3')
  })

  it('no navegador fica armada até entrar na tela', () => {
    render()
    expect(track().dataset.state).toBe('armed')
    expect(track().style.getPropertyValue('--stops')).toBe('4')
  })

  it('ao entrar na tela é mostrada, e o observador se desliga', () => {
    const observers: { callback: IntersectionObserverCallback; disconnect: () => void }[] = []
    const disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        callback: IntersectionObserverCallback
        constructor(callback: IntersectionObserverCallback) {
          this.callback = callback
          observers.push({ callback, disconnect })
        }
        observe() {}
        unobserve() {}
        disconnect() {
          disconnect()
        }
        takeRecords() {
          return []
        }
      },
    )
    render()
    expect(track().dataset.state).toBe('armed')
    const [observer] = observers
    act(() => {
      observer.callback(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })
    expect(track().dataset.state).toBe('armed')
    act(() => {
      observer.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })
    expect(track().dataset.state).toBe('shown')
    expect(disconnect).toHaveBeenCalled()
  })
})
