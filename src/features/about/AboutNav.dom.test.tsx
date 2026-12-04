import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AboutNav from './AboutNav'

const items = [
  { id: 'o-que-eu-faco', label: 'O que eu faço' },
  { id: 'stack', label: 'Stack' },
  { id: 'filosofia', label: 'Filosofia' },
  { id: 'como-penso', label: 'Como penso' },
]

let frames: Map<number, FrameRequestCallback>
let nextFrame: number
const cancelled: number[] = []

const flush = () =>
  act(() => {
    const pending = [...frames.values()]
    frames.clear()
    for (const callback of pending) callback(0)
  })

const mount = () =>
  render(
    <>
      {items.map((item) => (
        <section key={item.id} id={item.id} />
      ))}
      <AboutNav items={items} label="Nesta página" />
    </>,
  )

const place = (tops: number[]) => {
  items.forEach((item, index) => {
    const section = document.getElementById(item.id) as HTMLElement
    section.getBoundingClientRect = () =>
      ({ top: tops[index], bottom: tops[index] + 100 }) as DOMRect
  })
}

const pageHeight = (height: number) =>
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: height,
    configurable: true,
  })

const nav = () => screen.getByRole('navigation', { name: 'Nesta página', hidden: true })

const current = () =>
  within(nav())
    .getAllByRole('link', { hidden: true })
    .filter((link) => link.getAttribute('aria-current') === 'location')
    .map((link) => link.textContent)

beforeEach(() => {
  frames = new Map()
  nextFrame = 0
  cancelled.length = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame += 1
    frames.set(nextFrame, callback)
    return nextFrame
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    cancelled.push(id)
    frames.delete(id)
  })
  pageHeight(5000)
})

afterEach(() => {
  Reflect.deleteProperty(document.documentElement, 'scrollHeight')
  document.documentElement.style.scrollPaddingTop = ''
})

describe('índice lateral do Sobre no DOM', () => {
  it('cada item mostra só o texto, sem número, e leva à âncora da seção', () => {
    mount()
    const links = within(nav()).getAllByRole('link', { hidden: true })
    expect(links.map((link) => link.textContent)).toEqual([
      'O que eu faço',
      'Stack',
      'Filosofia',
      'Como penso',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#o-que-eu-faco',
      '#stack',
      '#filosofia',
      '#como-penso',
    ])
    expect(within(nav()).getByRole('list', { hidden: true }).tagName).toBe('OL')
  })

  it('o título visível repete o nome da navegação e fica fora do leitor de tela', () => {
    mount()
    const title = within(nav()).getByText('Nesta página')
    expect(title.getAttribute('aria-hidden')).toBe('true')
  })

  it('começa com a primeira seção marcada, e só ela', () => {
    mount()
    expect(current()).toEqual(['O que eu faço'])
  })

  it('sem JavaScript, o HTML do servidor já traz a primeira seção marcada', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(<AboutNav items={items} label="Nesta página" />)
    document.body.append(host)
    try {
      expect(current()).toEqual(['O que eu faço'])
    } finally {
      host.remove()
    }
  })

  it('ao montar com a página já rolada, marca a seção da posição sem esperar a rolagem', () => {
    render(
      <div>
        {items.map((item) => (
          <section key={item.id} id={item.id} />
        ))}
      </div>,
    )
    place([-900, -500, 100, 900])
    render(<AboutNav items={items} label="Nesta página" />)
    expect(current()).toEqual(['Filosofia'])
  })

  it('ao rolar, marca a seção que passou da linha de leitura, no quadro seguinte', () => {
    mount()
    place([-400, 100, 600, 1200])
    fireEvent.scroll(window)
    fireEvent.scroll(window)
    expect(frames.size).toBe(1)
    expect(current()).toEqual(['O que eu faço'])
    flush()
    expect(current()).toEqual(['Stack'])
  })

  it('ao redimensionar, recalcula a seção atual', () => {
    mount()
    place([-900, -500, 100, 900])
    fireEvent(window, new Event('resize'))
    flush()
    expect(current()).toEqual(['Filosofia'])
  })

  it('no fim da página, marca a última seção', () => {
    mount()
    place([-900, -500, -200, 300])
    pageHeight(768)
    fireEvent.scroll(window)
    flush()
    expect(current()).toEqual(['Como penso'])
  })

  it('perto do fim, a seção na posição da âncora vence, com o deslocamento lido do scroll-padding e do scroll-margin', () => {
    mount()
    document.documentElement.style.scrollPaddingTop = '80px'
    ;(document.getElementById('o-que-eu-faco') as HTMLElement).style.scrollMarginTop = '16px'
    place([-500, 96, 300, 500])
    pageHeight(768)
    fireEvent.scroll(window)
    flush()
    expect(current()).toEqual(['Stack'])
  })

  it('ouve a rolagem sem bloquear', () => {
    const listen = vi.spyOn(window, 'addEventListener')
    mount()
    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    listen.mockRestore()
  })

  it('ao sair, cancela o quadro pendente e para de ouvir rolagem e redimensionamento', () => {
    const { unmount } = mount()
    fireEvent.scroll(window)
    const [pending] = frames.keys()
    unmount()
    expect(cancelled).toEqual([pending])
    fireEvent.scroll(window)
    fireEvent(window, new Event('resize'))
    expect(frames.size).toBe(0)
  })
})
