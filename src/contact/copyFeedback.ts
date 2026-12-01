export type CopyState = 'idle' | 'copied' | 'failed'

export const FEEDBACK_MS = 2000

export type FeedbackLabels = {
  copy: string
  copied: string
  failed: string
  copiedAnnounce: string
  failedAnnounce: string
}

export const feedbackText = (
  state: CopyState,
  labels: FeedbackLabels,
): { label: string; announce: string } => {
  if (state === 'copied') return { label: labels.copied, announce: labels.copiedAnnounce }
  if (state === 'failed') return { label: labels.failed, announce: labels.failedAnnounce }
  return { label: labels.copy, announce: '' }
}

type Options = {
  write: (text: string) => Promise<void>
  select: () => void
  onChange: (state: CopyState) => void
  delay?: number
}

export const createCopyFeedback = ({ write, select, onChange, delay = FEEDBACK_MS }: Options) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  const clear = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  const show = (state: CopyState) => {
    if (disposed) return
    clear()
    onChange(state)
    timer = setTimeout(() => {
      timer = undefined
      onChange('idle')
    }, delay)
  }

  const trySelect = () => {
    try {
      select()
    } catch {
      return
    }
  }

  return {
    copy: async (text: string): Promise<void> => {
      try {
        await write(text)
        show('copied')
      } catch {
        if (disposed) return
        trySelect()
        show('failed')
      }
    },
    dispose: () => {
      disposed = true
      clear()
    },
  }
}

export const clipboardWrite = (text: string): Promise<void> => {
  const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard
  if (!clipboard?.writeText) return Promise.reject(new Error('Clipboard API indisponível'))
  return clipboard.writeText(text)
}

export const selectContents = (doc: Document, id: string): void => {
  const target = doc.getElementById(id)
  const selection = doc.defaultView?.getSelection()
  if (!target || !selection) return
  const range = doc.createRange()
  range.selectNodeContents(target)
  selection.removeAllRanges()
  selection.addRange(range)
}
