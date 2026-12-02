const INTERACTIVE =
  'a, button, input, select, textarea, label, summary, video, audio, [role="button"], [contenteditable]'

type ClickTarget = { closest: (selector: string) => unknown } | null

export const shouldCloseOnBodyClick = (target: ClickTarget, selectedText: string): boolean =>
  target !== null && selectedText.trim() === '' && !target.closest(INTERACTIVE)
