import { act, fireEvent, isInaccessible, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest'
import { MOTION_KEY } from '@/lib/motion/motion'
import { CURTAIN_MS } from './curtain'

const navigation = vi.hoisted(() => ({
  pathname: '/',
  push: (_target: string) => {},
  prefetch: (_target: string) => {},
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: navigation.push, prefetch: navigation.prefetch }),
  usePathname: () => navigation.pathname,
}))

type Animate = (keyframes: unknown, options: { duration: number }) => { finished: Promise<unknown> }

const Links = () => (
  <>
    <a href="/pt/sobre">Sobre</a>
    <a href="/pt/sobre#trajetoria">Trajetória</a>
    <a href="/pt/sobre" data-transition="off">
      Sem cortina
    </a>
    <a href="#main-content">Pular para o conteúdo</a>
    <a href="https://example.com/pt/sobre">Fora</a>
    <main id="main-content" tabIndex={-1}>
      Conteúdo
    </main>
  </>
)

const load = async ({ animate }: { animate?: Animate } = {}) => {
  vi.resetModules()
  const { default: PageCurtain } = await import('./PageCurtain')
  const curtain = render(<PageCurtain />)
  render(<Links />)
  const overlay = curtain.container.firstElementChild as HTMLDivElement
  if (animate) Object.defineProperty(overlay, 'animate', { value: animate })
  const arrive = (pathname: string) => {
    navigation.pathname = pathname
    curtain.rerender(<PageCurtain />)
  }
  return { overlay, arrive, unmount: curtain.unmount }
}

const link = (name: string) => screen.getByRole('link', { name })

const click = (element: Element, init: MouseEventInit = {}) => {
  let prevented = false
  const record = (event: Event) => {
    prevented = event.defaultPrevented
    event.preventDefault()
  }
  window.addEventListener('click', record)
  fireEvent.click(element, init)
  window.removeEventListener('click', record)
  return prevented
}

const main = () => screen.getByRole('main')

let push: Mock<(target: string) => void>
let prefetch: Mock<(target: string) => void>
let scrollTo: Mock<(x: number, y: number) => void>

beforeEach(() => {
  localStorage.clear()
  navigation.pathname = '/'
  push = vi.fn<(target: string) => void>()
  prefetch = vi.fn<(target: string) => void>()
  navigation.push = push
  navigation.prefetch = prefetch
  scrollTo = vi.fn<(x: number, y: number) => void>()
  vi.stubGlobal('scrollTo', scrollTo)
})

describe('cortina de troca de página no DOM', () => {
  it('é só um painel decorativo, escondido e sem estilo antes de uma transição', async () => {
    const { overlay } = await load()
    expect(overlay.classList.contains('page-curtain')).toBe(true)
    expect(isInaccessible(overlay)).toBe(true)
    expect(overlay.getAttribute('style')).toBeNull()
  })

  it('clique em link interno: busca, cobre, navega, espera a rota, volta ao topo, descobre e foca o main', async () => {
    const { overlay, arrive } = await load()
    expect(click(link('Sobre'))).toBe(true)
    expect(prefetch).toHaveBeenCalledWith('/pt/sobre')
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/pt/sobre'))
    expect(overlay.style.visibility).toBe('visible')
    expect(overlay.style.pointerEvents).toBe('auto')
    expect(overlay.style.willChange).toBe('clip-path')
    expect(document.activeElement).not.toBe(main())
    arrive('/pt/sobre')
    await vi.waitFor(() => expect(document.activeElement).toBe(main()))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    expect(overlay.style.visibility).toBe('hidden')
    expect(overlay.style.pointerEvents).toBe('none')
    expect(overlay.style.willChange).toBe('')
    expect(push).toHaveBeenCalledTimes(1)
  })

  it('com hash no destino não volta ao topo: o Next rola até a âncora', async () => {
    const { arrive } = await load()
    click(link('Trajetória'))
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/pt/sobre#trajetoria'))
    arrive('/pt/sobre')
    await vi.waitFor(() => expect(document.activeElement).toBe(main()))
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('anima a entrada e a saída com o plano da cortina', async () => {
    const animate = vi.fn<Animate>(() => ({ finished: Promise.resolve() }))
    const { arrive } = await load({ animate })
    click(link('Sobre'))
    await vi.waitFor(() => expect(push).toHaveBeenCalled())
    arrive('/pt/sobre')
    await vi.waitFor(() => expect(document.activeElement).toBe(main()))
    expect(animate).toHaveBeenCalledTimes(2)
    expect(animate.mock.calls.map(([, options]) => options.duration)).toEqual([
      CURTAIN_MS,
      CURTAIN_MS,
    ])
  })

  it('com as animações paradas troca a página sem animar a cortina', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    const animate = vi.fn<Animate>(() => ({ finished: Promise.resolve() }))
    const { arrive } = await load({ animate })
    click(link('Sobre'))
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/pt/sobre'))
    arrive('/pt/sobre')
    await vi.waitFor(() => expect(document.activeElement).toBe(main()))
    expect(animate).not.toHaveBeenCalled()
  })

  it('durante a transição engole um segundo clique, sem navegar de novo', async () => {
    let finish: () => void = () => {}
    const animate = vi.fn<Animate>(() => ({
      finished: new Promise<void>((resolve) => {
        finish = resolve
      }),
    }))
    await load({ animate })
    expect(click(link('Sobre'))).toBe(true)
    expect(click(link('Trajetória'))).toBe(true)
    await act(async () => finish())
    await vi.waitFor(() => expect(push).toHaveBeenCalledTimes(1))
    expect(push).toHaveBeenCalledWith('/pt/sobre')
  })

  it('voltar do navegador durante a entrada cancela a navegação, descobre a tela e não foca', async () => {
    let finish: () => void = () => {}
    const animate = vi.fn<Animate>(() => ({
      finished: new Promise<void>((resolve) => {
        finish = resolve
      }),
    }))
    const { overlay } = await load({ animate })
    click(link('Sobre'))
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await act(async () => finish())
    await act(async () => finish())
    await vi.waitFor(() => expect(overlay.style.visibility).toBe('hidden'))
    expect(push).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(main())
  })

  it('deixa passar o clique com Ctrl, o link sem cortina, o hash da própria página e outro site', async () => {
    await load()
    expect(click(link('Sobre'), { ctrlKey: true })).toBe(false)
    expect(click(link('Sem cortina'))).toBe(false)
    expect(click(link('Pular para o conteúdo'))).toBe(false)
    expect(click(link('Fora'))).toBe(false)
    expect(prefetch).not.toHaveBeenCalled()
  })

  it('desmontada, para de interceptar os cliques', async () => {
    const { unmount } = await load()
    unmount()
    expect(click(link('Sobre'))).toBe(false)
    expect(prefetch).not.toHaveBeenCalled()
  })
})
