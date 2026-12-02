const INTERACTIVE =
  'a, button, input, select, textarea, label, summary, video, audio, [role="button"], [contenteditable]'

type ClickTarget = { closest: (selector: string) => unknown } | null

export const shouldCloseOnBodyClick = (target: ClickTarget, selectedText: string): boolean =>
  target !== null && selectedText.trim() === '' && !target.closest(INTERACTIVE)

export const BODY_CLICK_CLOSE_DELAY_MS = 250

export const shouldCloseOnClick = ({
  detail,
  target,
  selectedText,
}: {
  detail: number
  target: ClickTarget
  selectedText: string
}): boolean => detail === 1 && shouldCloseOnBodyClick(target, selectedText)

export const createBodyClickCloser = ({
  readSelection,
  onClose,
}: {
  readSelection: () => string
  onClose: () => void
}) => {
  let timer: ReturnType<typeof setTimeout> | undefined

  const cancel = () => {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
  }

  const click = ({ detail, target }: { detail: number; target: ClickTarget }) => {
    cancel()
    if (!shouldCloseOnClick({ detail, target, selectedText: readSelection() })) return
    timer = setTimeout(() => {
      timer = undefined
      if (readSelection().trim() !== '') return
      onClose()
    }, BODY_CLICK_CLOSE_DELAY_MS)
  }

  return { click, cancel }
}

export const headerAboveViewport = ({ top }: { top: number }): boolean => top < 0
