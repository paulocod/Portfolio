import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BODY_CLICK_CLOSE_DELAY_MS,
  createBodyClickCloser,
  headerAboveViewport,
  shouldCloseOnBodyClick,
  shouldCloseOnClick,
} from './bodyClick'

const element = (insideOf: string[] = []) => ({
  closest: (selector: string) =>
    selector
      .split(',')
      .map((part) => part.trim())
      .some((part) => insideOf.includes(part))
      ? {}
      : null,
})

describe('clique no corpo aberto do cargo', () => {
  it('fecha quando o clique cai em texto comum, sem seleção', () => {
    expect(shouldCloseOnBodyClick(element(), '')).toBe(true)
  })

  it.each([
    'a',
    'button',
    'input',
    'select',
    'textarea',
    'label',
    'summary',
    'video',
    'audio',
    '[role="button"]',
    '[contenteditable]',
  ])('não fecha quando o clique cai dentro de %s', (tag) => {
    expect(shouldCloseOnBodyClick(element([tag]), '')).toBe(false)
  })

  it('não fecha quando há texto selecionado', () => {
    expect(shouldCloseOnBodyClick(element(), 'Kubernetes')).toBe(false)
  })

  it('ignora seleção só de espaços', () => {
    expect(shouldCloseOnBodyClick(element(), '  \n')).toBe(true)
  })

  it('não fecha sem alvo', () => {
    expect(shouldCloseOnBodyClick(null, '')).toBe(false)
  })
})

describe('clique único no corpo, adiado para não brigar com o duplo clique', () => {
  it('a decisão só fecha no primeiro clique, sem seleção e fora de controles', () => {
    expect(shouldCloseOnClick({ detail: 1, target: element(), selectedText: '' })).toBe(true)
    expect(shouldCloseOnClick({ detail: 2, target: element(), selectedText: '' })).toBe(false)
    expect(shouldCloseOnClick({ detail: 3, target: element(), selectedText: '' })).toBe(false)
    expect(shouldCloseOnClick({ detail: 0, target: element(), selectedText: '' })).toBe(false)
    expect(shouldCloseOnClick({ detail: 1, target: element(['a']), selectedText: '' })).toBe(false)
    expect(shouldCloseOnClick({ detail: 1, target: element(), selectedText: 'Go' })).toBe(false)
  })

  describe('agendamento', () => {
    let selection = ''
    const onClose = vi.fn()
    const closer = () => createBodyClickCloser({ readSelection: () => selection, onClose })

    beforeEach(() => {
      vi.useFakeTimers()
      selection = ''
      onClose.mockReset()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('o intervalo é curto e nomeado', () => {
      expect(BODY_CLICK_CLOSE_DELAY_MS).toBe(250)
    })

    it('fecha só depois do intervalo', () => {
      const body = closer()
      body.click({ detail: 1, target: element() })
      vi.advanceTimersByTime(BODY_CLICK_CLOSE_DELAY_MS - 1)
      expect(onClose).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('o segundo clique do duplo clique cancela o fechamento', () => {
      const body = closer()
      body.click({ detail: 1, target: element() })
      vi.advanceTimersByTime(100)
      body.click({ detail: 2, target: element() })
      vi.advanceTimersByTime(BODY_CLICK_CLOSE_DELAY_MS * 2)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('o dblclick cancela o fechamento', () => {
      const body = closer()
      body.click({ detail: 1, target: element() })
      body.cancel()
      vi.advanceTimersByTime(BODY_CLICK_CLOSE_DELAY_MS * 2)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('não fecha se houver texto selecionado na hora de fechar', () => {
      const body = closer()
      body.click({ detail: 1, target: element() })
      selection = 'Kubernetes'
      vi.advanceTimersByTime(BODY_CLICK_CLOSE_DELAY_MS)
      expect(onClose).not.toHaveBeenCalled()
    })

    it('não agenda nada para clique em controle', () => {
      const body = closer()
      body.click({ detail: 1, target: element(['button']) })
      vi.advanceTimersByTime(BODY_CLICK_CLOSE_DELAY_MS)
      expect(onClose).not.toHaveBeenCalled()
    })
  })
})

describe('cabeçalho do cargo depois de fechar pelo corpo', () => {
  it('rola só quando o topo do botão está acima da área visível', () => {
    expect(headerAboveViewport({ top: -1 })).toBe(true)
    expect(headerAboveViewport({ top: 0 })).toBe(false)
    expect(headerAboveViewport({ top: 320 })).toBe(false)
  })
})
