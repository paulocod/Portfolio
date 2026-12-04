import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RoleDisclosure, { RoleDisclosureView } from './RoleDisclosure'
import './experience.css'

const disclosure = (open: boolean) => (
  <RoleDisclosure
    id="role-x"
    company="Empresa"
    title="Engenheiro"
    bodyClassName="experience-role__body"
    open={open}
  >
    <p>conteúdo do cargo</p>
    <a href="/pt/projetos">um link</a>
    <button type="button">um botão</button>
  </RoleDisclosure>
)

const staticView = (expanded: boolean) => (
  <RoleDisclosureView
    id="role-x"
    company="Empresa"
    title="Engenheiro"
    bodyClassName="experience-role__body"
    enhanced={false}
    expanded={expanded}
    toggled={false}
    onToggle={() => undefined}
  >
    <p>conteúdo do cargo</p>
  </RoleDisclosureView>
)

const body = () => document.getElementById('role-x') as HTMLElement
const toggle = () => screen.getByRole('button', { name: /^Empresa/ })
const wrapper = () => body().parentElement as HTMLElement
const paragraph = () => screen.getByText('conteúdo do cargo')

const hydrate = (open: boolean, before: (container: HTMLElement) => void = () => undefined) => {
  const container = document.createElement('div')
  container.innerHTML = renderToString(disclosure(open))
  document.body.appendChild(container)
  before(container)
  return render(disclosure(open), { container, hydrate: true })
}

const clickBody = (target: Element, detail = 1) => fireEvent.click(target, { detail })

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.getSelection()?.removeAllRanges()
})

describe('cargo sem JavaScript', () => {
  it('abre e fecha por details e summary, com o nome da empresa num h2 dentro do summary', () => {
    const { container } = render(staticView(true))
    const details = container.querySelector('details') as HTMLDetailsElement
    expect(details.open).toBe(true)
    const summary = details.querySelector('summary') as HTMLElement
    expect(within(summary).getByRole('heading', { level: 2 }).textContent).toBe('Empresa')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('o corpo é irmão do details e some quando ele está fechado', () => {
    const { container, rerender } = render(staticView(false))
    const details = container.querySelector('details') as HTMLDetailsElement
    expect(details.open).toBe(false)
    expect(details.nextElementSibling).toBe(body())
    expect(getComputedStyle(body()).display).toBe('none')
    rerender(staticView(true))
    expect(getComputedStyle(body()).display).not.toBe('none')
  })
})

describe('cargo com JavaScript', () => {
  it('o título vira um h2 de verdade com um botão dentro, sem details nem summary', () => {
    const { container } = render(disclosure(false))
    expect(container.querySelector('details')).toBeNull()
    expect(container.querySelector('summary')).toBeNull()
    const heading = screen.getByRole('heading', { level: 2 })
    const button = within(heading).getByRole('button')
    expect(button.getAttribute('type')).toBe('button')
    expect(button.textContent).toBe('EmpresaEngenheiro')
  })

  it('o botão controla o corpo e diz se está aberto; o corpo não vira controle', () => {
    render(disclosure(true))
    expect(toggle().getAttribute('aria-controls')).toBe('role-x')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    expect(body().getAttribute('role')).toBeNull()
    expect(body().hasAttribute('aria-expanded')).toBe(false)
    expect(body().hasAttribute('tabindex')).toBe(false)
  })

  it('o corpo é o mesmo nó nos dois modos: último filho do bloco do cargo', () => {
    const { container: plain } = render(staticView(true))
    expect(plain.firstElementChild?.lastElementChild?.id).toBe('role-x')
    const { container } = render(disclosure(true))
    expect(container.firstElementChild?.lastElementChild?.id).toBe('role-x')
  })

  it('aberto, marca o estado; a animação só vale depois de um clique', async () => {
    render(disclosure(true))
    expect(wrapper().hasAttribute('data-open')).toBe(true)
    expect(wrapper().hasAttribute('data-toggled')).toBe(false)
    await userEvent.click(toggle())
    expect(wrapper().hasAttribute('data-open')).toBe(false)
    expect(wrapper().hasAttribute('data-toggled')).toBe(true)
    await userEvent.click(toggle())
    expect(wrapper().hasAttribute('data-open')).toBe(true)
  })

  it('fechado, o corpo fica oculto; aberto, aparece', async () => {
    render(disclosure(false))
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(body().hasAttribute('hidden')).toBe(true)
    await userEvent.click(toggle())
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    expect(body().hasAttribute('hidden')).toBe(false)
    expect(getComputedStyle(body()).display).toBe('flex')
  })

  it('o teclado abre e fecha pelo botão', async () => {
    render(disclosure(false))
    await userEvent.tab()
    expect(document.activeElement).toBe(toggle())
    await userEvent.keyboard('{Enter}')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard(' ')
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
  })
})

describe('busca da página', () => {
  it('fechado, o corpo fica achável pela busca e sem altura', () => {
    render(disclosure(false))
    expect(body().getAttribute('hidden')).toBe('until-found')
    expect(getComputedStyle(body()).paddingBlock).toBe('0px')
  })

  it('sem suporte a until-found, o corpo fechado só fica oculto e some', () => {
    const native = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onbeforematch')
    delete (HTMLElement.prototype as { onbeforematch?: unknown }).onbeforematch
    try {
      render(disclosure(false))
      expect(body().getAttribute('hidden')).toBe('')
      expect(getComputedStyle(body()).display).toBe('none')
    } finally {
      if (native) Object.defineProperty(HTMLElement.prototype, 'onbeforematch', native)
    }
  })

  it('achar o texto pela busca abre o cargo', () => {
    render(disclosure(false))
    act(() => {
      body().dispatchEvent(new Event('beforematch'))
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    expect(body().hasAttribute('hidden')).toBe(false)
  })
})

describe('troca para o botão depois da hidratação', () => {
  it('parte do estado que o details tem na hora, não só da prop', () => {
    hydrate(true, (container) => {
      ;(container.querySelector('details') as HTMLDetailsElement).open = false
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(body().hasAttribute('hidden')).toBe(true)
  })

  it('aberto antes da hidratação, segue aberto', () => {
    hydrate(false, (container) => {
      ;(container.querySelector('details') as HTMLDetailsElement).open = true
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('se o foco estava no summary, volta para o botão', () => {
    hydrate(true, (container) => {
      const summary = container.querySelector('summary') as HTMLElement
      summary.tabIndex = 0
      summary.focus()
    })
    expect(document.activeElement).toBe(toggle())
  })

  it('se o foco estava em outro lugar, não rouba o foco', () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    outside.focus()
    hydrate(true)
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })
})

describe('clique no corpo aberto', () => {
  it('fecha o cargo depois de um instante, para não brigar com o duplo clique', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(paragraph())
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(body().hasAttribute('hidden')).toBe(true)
    expect(wrapper().hasAttribute('data-toggled')).toBe(true)
  })

  it('o duplo clique cancela o fechamento', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(paragraph())
    fireEvent.dblClick(paragraph())
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('o segundo clique de uma sequência não fecha', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(paragraph(), 2)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it.each([
    ['link', () => screen.getByRole('link', { name: 'um link' })],
    ['botão', () => screen.getByRole('button', { name: 'um botão' })],
  ])('clique num %s dentro do corpo não fecha', (_, target) => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(target())
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('com texto selecionado, não fecha', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    const range = document.createRange()
    range.selectNodeContents(paragraph())
    window.getSelection()?.addRange(range)
    clickBody(paragraph())
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('se o texto for selecionado durante a espera, não fecha', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(paragraph())
    const range = document.createRange()
    range.selectNodeContents(paragraph())
    window.getSelection()?.addRange(range)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('fechado, o clique no corpo não faz nada', () => {
    vi.useFakeTimers()
    render(disclosure(false))
    clickBody(paragraph())
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(wrapper().hasAttribute('data-toggled')).toBe(false)
  })

  it('desmontar no meio da espera não fecha nem quebra', () => {
    vi.useFakeTimers()
    const onError = vi.spyOn(console, 'error')
    const { unmount } = render(disclosure(true))
    const idle = vi.getTimerCount()
    clickBody(paragraph())
    expect(vi.getTimerCount()).toBe(idle + 1)
    unmount()
    expect(vi.getTimerCount()).toBe(idle)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onError).not.toHaveBeenCalled()
  })

  it('fechar e reabrir pelo botão durante a espera cancela o fechamento pendente', () => {
    vi.useFakeTimers()
    render(disclosure(true))
    clickBody(paragraph())
    fireEvent.click(toggle())
    fireEvent.click(toggle())
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
  })

  it('fechado pelo corpo, traz o cabeçalho de volta se ele ficou acima da tela, sem animar', () => {
    vi.useFakeTimers()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(disclosure(true))
    vi.spyOn(toggle(), 'getBoundingClientRect').mockReturnValue({ top: -40 } as DOMRect)
    clickBody(paragraph())
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(scroll).toHaveBeenCalledTimes(1)
    expect(scroll.mock.contexts[0]).toBe(toggle())
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', behavior: 'auto' })
  })

  it('depois de trazer o cabeçalho, fechar pelo botão não rola de novo', () => {
    vi.useFakeTimers()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(disclosure(true))
    vi.spyOn(toggle(), 'getBoundingClientRect').mockReturnValue({ top: -40 } as DOMRect)
    clickBody(paragraph())
    act(() => {
      vi.advanceTimersByTime(250)
    })
    fireEvent.click(toggle())
    fireEvent.click(toggle())
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(scroll).toHaveBeenCalledTimes(1)
  })

  it('com o cabeçalho na tela, não rola', () => {
    vi.useFakeTimers()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(disclosure(true))
    vi.spyOn(toggle(), 'getBoundingClientRect').mockReturnValue({ top: 10 } as DOMRect)
    clickBody(paragraph())
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(scroll).not.toHaveBeenCalled()
  })

  it('fechar pelo botão não rola a página', async () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
    render(disclosure(true))
    vi.spyOn(toggle(), 'getBoundingClientRect').mockReturnValue({ top: -40 } as DOMRect)
    await userEvent.click(toggle())
    expect(scroll).not.toHaveBeenCalled()
  })
})

describe('estilo do botão do cargo', () => {
  it('herda a tipografia e ocupa a linha como o summary', () => {
    render(disclosure(true))
    const style = getComputedStyle(toggle())
    expect(style.width).toBe('100%')
    expect(style.textAlign).toBe('start')
    expect(getComputedStyle(screen.getByRole('heading', { level: 2 })).margin).toBe('0px')
  })
})
