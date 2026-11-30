'use client'

import './menu-toggle.css'

type Props = {
  label: string
  open: boolean
  onToggle: () => void
  controls?: string
}

const MenuToggle = ({ label, open, onToggle, controls }: Props) => (
  <button
    type="button"
    className="menu-toggle"
    aria-label={label}
    aria-expanded={open}
    aria-controls={controls}
    data-open={open}
    data-cursor="link"
    onClick={onToggle}
  >
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <line className="menu-toggle__bar menu-toggle__bar--top" x1="4" y1="8" x2="20" y2="8" />
      <line className="menu-toggle__bar menu-toggle__bar--bottom" x1="4" y1="16" x2="20" y2="16" />
    </svg>
  </button>
)

export default MenuToggle
