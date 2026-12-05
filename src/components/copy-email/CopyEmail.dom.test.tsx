import { act, isInaccessible, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pt } from '@/messages'
import CopyEmail from './CopyEmail'

const EMAIL = 'pessoa@exemplo.dev'

const labels = {
  copy: pt.Contact.Copy,
  copied: pt.Contact.Copied,
  failed: pt.Contact.CopyFailed,
  copiedAnnounce: pt.Contact.CopiedAnnounce,
  failedAnnounce: pt.Contact.CopyFailedAnnounce,
}

const NUDGE = ' '

const FEEDBACK_MS = 2000

const mount = () =>
  render(
    <>
      <a href={`mailto:${EMAIL}`}>
        <span id="alvo">{EMAIL}</span>
      </a>
      <CopyEmail email={EMAIL} targetId="alvo" labels={labels} />
    </>,
  )

const stubClipboard = (writeText?: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  })

const live = () => document.querySelector('output') as HTMLOutputElement
const announced = () => (live().textContent ?? '').replace(new RegExp(`${NUDGE}$`), '')
const button = (name: string | RegExp = labels.copy) => screen.getByRole('button', { name })

beforeEach(() => {
  document.documentElement.classList.add('js')
})

afterEach(() => {
  document.documentElement.classList.remove('js')
  window.getSelection()?.removeAllRanges()
  vi.useRealTimers()
  stubClipboard()
})

describe('sem JavaScript', () => {
  it('o botão some da tela e da árvore de acessibilidade', () => {
    document.documentElement.classList.remove('js')
    mount()
    expect(screen.queryByRole('button')).toBeNull()
    const hidden = screen.getByRole('button', { hidden: true })
    expect(isInaccessible(hidden)).toBe(true)
  })
})

describe('em repouso', () => {
  it('é um botão principal do componente base, que não envia formulário', () => {
    mount()
    expect(button().getAttribute('type')).toBe('button')
    expect(button().className).toBe('ui-button ui-button--primary contact-copy__button')
  })

  it('tem uma região viva educada, vazia e escondida da tela', () => {
    mount()
    expect(live().getAttribute('aria-live')).toBe('polite')
    expect(live().className).toBe('visually-hidden')
    expect(live().textContent).toBe('')
  })

  it('o mailto fica fora do botão', () => {
    mount()
    expect(button().closest('a')).toBeNull()
    expect(screen.getByRole('link', { name: EMAIL }).getAttribute('href')).toBe(`mailto:${EMAIL}`)
  })
})

describe('copiar', () => {
  it('copia o endereço, troca o rótulo, avisa e mantém o foco no botão', async () => {
    const written: string[] = []
    stubClipboard(async (text) => void written.push(text))
    mount()
    await userEvent.click(button())
    expect(written).toEqual([EMAIL])
    const copied = await screen.findByRole('button', { name: labels.copied })
    expect(copied.className).toBe('ui-button ui-button--secondary contact-copy__button')
    expect(document.activeElement).toBe(copied)
    expect(announced()).toBe(labels.copiedAnnounce)
    expect(window.getSelection()?.toString()).toBe('')
  })

  it('volta ao repouso dois segundos depois do aviso', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    stubClipboard(async () => undefined)
    mount()
    await user.click(button())
    await screen.findByRole('button', { name: labels.copied })
    act(() => {
      vi.advanceTimersByTime(FEEDBACK_MS - 50)
    })
    expect(button(labels.copied)).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(button().className).toContain('ui-button--primary')
    expect(live().textContent).toBe('')
  })

  it('copiar de novo muda o aviso por dentro, para o leitor de tela repetir', async () => {
    stubClipboard(async () => undefined)
    mount()
    await userEvent.click(button())
    await screen.findByRole('button', { name: labels.copied })
    const first = live().textContent
    await userEvent.click(button(labels.copied))
    await vi.waitFor(() => expect(live().textContent).not.toBe(first))
    expect([first, live().textContent].sort()).toEqual(
      [labels.copiedAnnounce, `${labels.copiedAnnounce}${NUDGE}`].sort(),
    )
  })
})

describe('quando não dá para copiar', () => {
  it('se a área de transferência recusa, seleciona o e-mail e avisa', async () => {
    stubClipboard(async () => {
      throw new Error('negado')
    })
    mount()
    await userEvent.click(button())
    const failed = await screen.findByRole('button', { name: labels.failed })
    expect(failed.className).toContain('ui-button--secondary')
    expect(window.getSelection()?.toString()).toBe(EMAIL)
    expect(announced()).toBe(labels.failedAnnounce)
    expect(document.activeElement).toBe(failed)
  })

  it('sem a API da área de transferência, seleciona o e-mail e avisa', async () => {
    stubClipboard()
    mount()
    await userEvent.click(button())
    await screen.findByRole('button', { name: labels.failed })
    expect(window.getSelection()?.toString()).toBe(EMAIL)
    expect(announced()).toBe(labels.failedAnnounce)
  })
})

describe('desmontar', () => {
  it('desmontar no meio do aviso não deixa timer nem erro', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onError = vi.spyOn(console, 'error')
    stubClipboard(async () => undefined)
    const { unmount } = mount()
    await user.click(button())
    await screen.findByRole('button', { name: labels.copied })
    unmount()
    expect(vi.getTimerCount()).toBe(0)
    act(() => {
      vi.advanceTimersByTime(FEEDBACK_MS * 2)
    })
    expect(onError).not.toHaveBeenCalled()
    onError.mockRestore()
  })

  it('a cópia que termina depois de desmontar não avisa nem seleciona', async () => {
    let reject: (error: Error) => void = () => undefined
    const onError = vi.spyOn(console, 'error')
    stubClipboard(
      () =>
        new Promise<void>((_, fail) => {
          reject = fail
        }),
    )
    render(<span id="alvo">{EMAIL}</span>)
    const { unmount } = render(<CopyEmail email={EMAIL} targetId="alvo" labels={labels} />)
    await userEvent.click(button())
    unmount()
    await act(async () => reject(new Error('tarde')))
    expect(window.getSelection()?.toString()).toBe('')
    expect(onError).not.toHaveBeenCalled()
    onError.mockRestore()
  })
  it('a cópia que dá certo depois de desmontar não deixa timer do aviso', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    let resolve: () => void = () => undefined
    stubClipboard(
      () =>
        new Promise<void>((done) => {
          resolve = done
        }),
    )
    const { unmount } = mount()
    await user.click(button())
    unmount()
    vi.runOnlyPendingTimers()
    expect(vi.getTimerCount()).toBe(0)
    await act(async () => resolve())
    expect(vi.getTimerCount()).toBe(0)
  })
})
