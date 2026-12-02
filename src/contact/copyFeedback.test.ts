import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clipboardWrite,
  createCopyFeedback,
  FEEDBACK_MS,
  feedbackText,
  feedbackVariant,
  selectContents,
} from './copyFeedback'

const setup = (write: (text: string) => Promise<void>) => {
  const onChange = vi.fn()
  const select = vi.fn()
  const feedback = createCopyFeedback({ write, select, onChange })
  return { feedback, onChange, select }
}

describe('aviso de cópia', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('dura 2 s', () => {
    expect(FEEDBACK_MS).toBe(2000)
  })

  it('copia o texto, mostra "copiado" e volta ao rótulo original depois de 2 s', async () => {
    const write = vi.fn().mockResolvedValue(undefined)
    const { feedback, onChange } = setup(write)
    await feedback.copy('a@b.dev')
    expect(write).toHaveBeenCalledWith('a@b.dev')
    expect(onChange.mock.calls).toEqual([['copied', 1]])
    vi.advanceTimersByTime(FEEDBACK_MS - 1)
    expect(onChange.mock.calls).toEqual([['copied', 1]])
    vi.advanceTimersByTime(1)
    expect(onChange.mock.calls).toEqual([
      ['copied', 1],
      ['idle', 1],
    ])
  })

  it('clique repetido reinicia a contagem, sem voltar antes da hora', async () => {
    const { feedback, onChange } = setup(vi.fn().mockResolvedValue(undefined))
    await feedback.copy('a@b.dev')
    vi.advanceTimersByTime(1500)
    await feedback.copy('a@b.dev')
    vi.advanceTimersByTime(1500)
    expect(onChange.mock.calls).toEqual([
      ['copied', 1],
      ['copied', 2],
    ])
    vi.advanceTimersByTime(500)
    expect(onChange.mock.calls).toEqual([
      ['copied', 1],
      ['copied', 2],
      ['idle', 2],
    ])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('se a área de transferência falha, seleciona o e-mail e avisa, sem lançar erro', async () => {
    const { feedback, onChange, select } = setup(vi.fn().mockRejectedValue(new Error('negado')))
    await expect(feedback.copy('a@b.dev')).resolves.toBeUndefined()
    expect(select).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls).toEqual([['failed', 1]])
    vi.advanceTimersByTime(FEEDBACK_MS)
    expect(onChange.mock.calls).toEqual([
      ['failed', 1],
      ['idle', 1],
    ])
  })

  it('se a seleção também falha, ainda avisa sem lançar erro', async () => {
    const onChange = vi.fn()
    const feedback = createCopyFeedback({
      write: vi.fn().mockRejectedValue(new Error('negado')),
      select: () => {
        throw new Error('sem seleção')
      },
      onChange,
    })
    await expect(feedback.copy('a@b.dev')).resolves.toBeUndefined()
    expect(onChange.mock.calls).toEqual([['failed', 1]])
  })

  it('ao desmontar, limpa o timer e ignora a cópia que ainda estava em andamento', async () => {
    let finish: () => void = () => undefined
    const { feedback, onChange } = setup(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    const pending = feedback.copy('a@b.dev')
    feedback.dispose()
    finish()
    await pending
    expect(onChange).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('ao desmontar com o aviso na tela, o timer some e o estado não muda mais', async () => {
    const { feedback, onChange } = setup(vi.fn().mockResolvedValue(undefined))
    await feedback.copy('a@b.dev')
    feedback.dispose()
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(FEEDBACK_MS)
    expect(onChange.mock.calls).toEqual([['copied', 1]])
  })

  it('cada clique ganha um número novo, também depois de uma falha', async () => {
    const { feedback, onChange } = setup(vi.fn().mockRejectedValue(new Error('negado')))
    await feedback.copy('a@b.dev')
    await feedback.copy('a@b.dev')
    expect(onChange.mock.calls).toEqual([
      ['failed', 1],
      ['failed', 2],
    ])
  })
})

describe('clipboardWrite', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('rejeita quando o navegador não tem a Clipboard API', async () => {
    vi.stubGlobal('navigator', {})
    await expect(clipboardWrite('a@b.dev')).rejects.toThrow()
  })

  it('usa navigator.clipboard.writeText quando existe', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    await clipboardWrite('a@b.dev')
    expect(writeText).toHaveBeenCalledWith('a@b.dev')
  })
})

describe('selectContents', () => {
  it('seleciona todo o conteúdo do elemento pelo id', () => {
    const target = {}
    const range = { selectNodeContents: vi.fn() }
    const selection = { removeAllRanges: vi.fn(), addRange: vi.fn() }
    const doc = {
      getElementById: vi.fn().mockReturnValue(target),
      createRange: () => range,
      defaultView: { getSelection: () => selection },
    } as unknown as Document
    selectContents(doc, 'contact-card-email')
    expect(doc.getElementById).toHaveBeenCalledWith('contact-card-email')
    expect(range.selectNodeContents).toHaveBeenCalledWith(target)
    expect(selection.removeAllRanges).toHaveBeenCalled()
    expect(selection.addRange).toHaveBeenCalledWith(range)
  })

  it('não faz nada se o elemento não existe', () => {
    const doc = {
      getElementById: () => null,
      createRange: vi.fn(),
      defaultView: { getSelection: () => null },
    } as unknown as Document
    expect(() => selectContents(doc, 'x')).not.toThrow()
    expect(doc.createRange).not.toHaveBeenCalled()
  })
})

describe('feedbackText', () => {
  const labels = {
    copy: 'Copiar',
    copied: 'Copiado',
    failed: 'Selecionado',
    copiedAnnounce: 'E-mail copiado.',
    failedAnnounce: 'Não deu para copiar.',
  }

  it('em repouso mostra o rótulo original e não anuncia nada', () => {
    expect(feedbackText('idle', labels)).toEqual({ label: 'Copiar', announce: '' })
  })

  it('copiado mostra o rótulo e o aviso de cópia', () => {
    expect(feedbackText('copied', labels)).toEqual({
      label: 'Copiado',
      announce: 'E-mail copiado.',
    })
  })

  it('o mesmo estado em cliques seguidos muda o texto do aviso, para o leitor de tela anunciar de novo', () => {
    for (const state of ['copied', 'failed'] as const) {
      const first = feedbackText(state, labels, 1).announce
      const second = feedbackText(state, labels, 2).announce
      expect(first).not.toBe(second)
      expect(first.trim()).toBe(second.trim())
      expect(feedbackText(state, labels, 3).announce).toBe(first)
    }
    expect(feedbackText('idle', labels, 1).announce).toBe('')
  })

  it('falha mostra o rótulo e o aviso de falha', () => {
    expect(feedbackText('failed', labels)).toEqual({
      label: 'Selecionado',
      announce: 'Não deu para copiar.',
    })
  })
})

describe('feedbackVariant', () => {
  it('o botão é primário no repouso e fantasma enquanto mostra o aviso, como no desenho de estados', () => {
    expect(feedbackVariant('idle')).toBe('primary')
    expect(feedbackVariant('copied')).toBe('secondary')
    expect(feedbackVariant('failed')).toBe('secondary')
  })
})
