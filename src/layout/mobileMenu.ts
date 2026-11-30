export const MENU_ID = 'menu-principal'

export const MENU_DESKTOP_QUERY = '(min-width: 1024px)'

interface TabInput {
  index: number
  count: number
  shift: boolean
}

export const focusTargetOnTab = ({ index, count, shift }: TabInput): number | null => {
  if (count === 0) return null
  const last = count - 1
  if (index < 0) return shift ? last : 0
  if (shift && index === 0) return last
  if (!shift && index === last) return 0
  return null
}

export const isEscape = ({ key }: { key: string }): boolean => key === 'Escape' || key === 'Esc'

interface NavigationInput {
  open: boolean
  previous: string
  current: string
}

export const shouldCloseOnNavigation = ({ open, previous, current }: NavigationInput): boolean =>
  open && previous !== current
