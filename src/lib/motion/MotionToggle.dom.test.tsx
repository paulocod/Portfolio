import { act, isInaccessible, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import './motion-off.css'
import { MOTION_KEY, SYSTEM_MOTION_QUERY } from './motion'

const stubSystem = (initial: boolean) => {
  const listeners = new Set<() => void>()
  let matches = initial
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query === SYSTEM_MOTION_QUERY && matches
    },
    media: query,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }))
  return (next: boolean) =>
    act(() => {
      matches = next
      for (const listener of [...listeners]) listener()
    })
}

const load = async ({ system = false, locale = 'pt' as 'pt' | 'en' } = {}) => {
  const setSystem = stubSystem(system)
  vi.resetModules()
  const [{ NextIntlClientProvider }, { default: MotionToggle }] = await Promise.all([
    import('next-intl'),
    import('./MotionToggle'),
  ])
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <MotionToggle />
      <p>Texto animado</p>
    </NextIntlClientProvider>,
  )
  return { setSystem, paragraph: screen.getByText('Texto animado') }
}

const button = (name = pt.Motion.Label) => screen.getByRole('button', { name })

const icon = (name?: string) => button(name).querySelector('svg') as SVGElement

beforeAll(async () => {
  await Promise.all([import('next-intl'), import('./MotionToggle')])
}, 30_000)

beforeEach(() => {
  localStorage.clear()
  Reflect.deleteProperty(document.documentElement.dataset, 'motion')
})

describe('botão de parar as animações no DOM', () => {
  it('é o IconButton dos componentes base, que não envia formulário, solto e com ícone decorativo', async () => {
    await load()
    expect(button()).toHaveProperty('type', 'button')
    expect(button().getAttribute('aria-pressed')).toBe('false')
    expect(button().hasAttribute('aria-disabled')).toBe(false)
    expect(button().classList.contains('ui-icon-button')).toBe(true)
    expect(button().getAttribute('data-toggle')).toBe('motion')
    expect(isInaccessible(icon())).toBe(true)
  })

  it('o rótulo vem no idioma da página', async () => {
    await load({ locale: 'en' })
    expect(button(en.Motion.Label).getAttribute('aria-pressed')).toBe('false')
  })

  it('o aviso do sistema é mais longo que o rótulo, nos dois idiomas', () => {
    for (const messages of [pt, en]) {
      expect(messages.Motion.Label.length).toBeGreaterThan(0)
      expect(messages.Motion.System.length).toBeGreaterThan(messages.Motion.Label.length)
    }
  })

  it('clicar para as animações, grava a escolha, marca o documento e troca o ícone', async () => {
    const { paragraph } = await load()
    const pause = icon().outerHTML
    await userEvent.click(button())
    expect(button().getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.motion).toBe('reduced')
    expect(localStorage.getItem(MOTION_KEY)).toBe('reduced')
    expect(icon().outerHTML).not.toBe(pause)
    expect(isInaccessible(icon())).toBe(true)
    expect(getComputedStyle(paragraph).transitionDuration).toBe('0.00001s')
    expect(getComputedStyle(paragraph).animationDuration).toBe('0.00001s')
    expect(getComputedStyle(paragraph).animationIterationCount).toBe('1')
  })

  it('clicar de novo volta a animar e grava full', async () => {
    const { paragraph } = await load()
    const pause = icon().outerHTML
    await userEvent.click(button())
    await userEvent.click(button())
    expect(button().getAttribute('aria-pressed')).toBe('false')
    expect(document.documentElement.dataset.motion).toBe('full')
    expect(localStorage.getItem(MOTION_KEY)).toBe('full')
    expect(icon().outerHTML).toBe(pause)
    expect(getComputedStyle(paragraph).transitionDuration).not.toBe('0.00001s')
  })

  it('a escolha guardada vale no próximo carregamento', async () => {
    localStorage.setItem(MOTION_KEY, 'reduced')
    await load()
    expect(button().getAttribute('aria-pressed')).toBe('true')
  })

  it('com o sistema pedindo menos movimento, fica pressionado, avisa o motivo e não desfaz', async () => {
    await load({ system: true })
    const pressed = button(pt.Motion.System)
    expect(pressed.getAttribute('aria-pressed')).toBe('true')
    expect(pressed.getAttribute('aria-disabled')).toBe('true')
    expect(getComputedStyle(pressed).cursor).toBe('default')
    await userEvent.click(pressed)
    expect(button(pt.Motion.System).getAttribute('aria-pressed')).toBe('true')
    expect(localStorage.getItem(MOTION_KEY)).toBeNull()
  })

  it('acompanha o sistema mudando com a página aberta', async () => {
    const { setSystem } = await load()
    setSystem(true)
    expect(button(pt.Motion.System).getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.motion).toBe('reduced')
    setSystem(false)
    expect(button().getAttribute('aria-pressed')).toBe('false')
    expect(document.documentElement.dataset.motion).toBe('full')
  })

  it('parar em outra aba para esta também', async () => {
    await load()
    act(() => {
      localStorage.setItem(MOTION_KEY, 'reduced')
      window.dispatchEvent(new StorageEvent('storage', { key: MOTION_KEY }))
    })
    expect(button().getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.motion).toBe('reduced')
  })
})
