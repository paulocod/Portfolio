export type CursorMode = 'default' | 'view' | 'link'

type Marked = { getAttribute: (name: string) => string | null }

type Hoverable = { closest: (selector: string) => Marked | null }

export const resolveCursorMode = (value: string | null | undefined): CursorMode =>
  value === 'view' || value === 'link' ? value : 'default'

export const modeFor = (target: Hoverable | null): CursorMode => {
  if (!target) return 'default'
  const marked = target.closest('[data-cursor]')
  if (marked) return resolveCursorMode(marked.getAttribute('data-cursor'))
  return target.closest('a[href], button') ? 'link' : 'default'
}

export const cursorEnabled = ({
  finePointer,
  reducedMotion,
}: {
  finePointer: boolean
  reducedMotion: boolean
}): boolean => finePointer && !reducedMotion
