import './menu-icon.css'

interface MenuIconProps {
  variant?: 'menu' | 'close'
}

export const MenuIcon = ({ variant = 'menu' }: MenuIconProps) => (
  <svg
    className={variant === 'close' ? 'menu-icon menu-icon--close' : 'menu-icon'}
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    aria-hidden="true"
    focusable="false"
  >
    <path className="menu-icon__line menu-icon__line--top" d="M4 7h16" />
    <path className="menu-icon__line menu-icon__line--middle" d="M4 12h16" />
    <path className="menu-icon__line menu-icon__line--bottom" d="M4 17h16" />
  </svg>
)
