import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PROJECT_SECTIONS } from '@/lib/content/projects'
import { pt } from '@/messages'
import CaseNav from './CaseNav'

const items = PROJECT_SECTIONS.map((id) => ({ id, label: pt.Case.Sections[id] }))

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
      <CaseNav items={items} title="Neste caso" />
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

const nav = () => screen.getByRole('navigation', { name: 'Neste caso' })

const current = () =>
  within(nav())
    .getAllByRole('link')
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

describe('índice lateral do estudo de caso no DOM', () => {
  it('cada item mostra só o nome da seção, sem número, e leva à âncora dela', () => {
    mount()
    const links = within(nav()).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(items.map((item) => item.label))
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      PROJECT_SECTIONS.map((id) => `#${id}`),
    )
    expect(within(nav()).getByRole('list').tagName).toBe('OL')
  })

  it('o título visível repete o nome da navegação e fica fora do leitor de tela', () => {
    mount()
    expect(within(nav()).getByText('Neste caso').getAttribute('aria-hidden')).toBe('true')
  })

  it('começa com a primeira parte marcada, e só ela', () => {
    mount()
    expect(current()).toEqual(['Contexto'])
  })

  it('sem JavaScript, o HTML do servidor já traz a primeira parte marcada', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToString(<CaseNav items={items} title="Neste caso" />)
    document.body.append(host)
    try {
      expect(current()).toEqual(['Contexto'])
    } finally {
      host.remove()
    }
  })

  it('ao montar com a página já rolada, marca a parte da posição sem esperar a rolagem', () => {
    render(
      <div>
        {items.map((item) => (
          <section key={item.id} id={item.id} />
        ))}
      </div>,
    )
    place([-900, 200, 500, 800, 1100, 1400, 1700, 2000])
    render(<CaseNav items={items} title="Neste caso" />)
    expect(current()).toEqual(['Problema'])
  })

  it('ao rolar, marca a parte que passou da linha de leitura, no quadro seguinte', () => {
    mount()
    place([-900, -600, -300, 100, 400, 700, 1000, 1300])
    fireEvent.scroll(window)
    fireEvent.scroll(window)
    expect(frames.size).toBe(1)
    expect(current()).toEqual(['Contexto'])
    flush()
    expect(current()).toEqual(['Arquitetura'])
  })

  it('ao redimensionar, recalcula a parte atual', () => {
    mount()
    place([-900, 200, 500, 800, 1100, 1400, 1700, 2000])
    fireEvent(window, new Event('resize'))
    flush()
    expect(current()).toEqual(['Problema'])
  })

  it('no fim da página, marca a última parte', () => {
    mount()
    place([-2000, -1700, -1400, -1100, -800, -500, -200, 300])
    pageHeight(768)
    fireEvent.scroll(window)
    flush()
    expect(current()).toEqual(['Aprendizados'])
  })

  it('perto do fim, a parte na posição da âncora vence, com o deslocamento lido do scroll-padding e do scroll-margin', () => {
    mount()
    document.documentElement.style.scrollPaddingTop = '80px'
    ;(document.getElementById('context') as HTMLElement).style.scrollMarginTop = '16px'
    place([-1500, -1200, -900, -600, -300, 96, 300, 500])
    pageHeight(768)
    fireEvent.scroll(window)
    flush()
    expect(current()).toEqual(['Resultado'])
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
