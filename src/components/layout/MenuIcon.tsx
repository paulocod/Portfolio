type MenuIconVariant = 'menu' | 'close'

type MenuIconProps = {
  variant?: MenuIconVariant
}

const line =
  'origin-[12px_12px] [transform-box:view-box] motion-on:transition-[transform,opacity] motion-on:duration-240 motion-on:ease-in-out'

const TOP = '[transform:rotate(45deg)_translateY(5px)]'
const BOTTOM = '[transform:rotate(-45deg)_translateY(-5px)]'

const lines: Record<MenuIconVariant, { top: string; middle: string; bottom: string }> = {
  menu: {
    top: `group-aria-expanded:${TOP}`,
    middle: 'group-aria-expanded:opacity-0',
    bottom: `group-aria-expanded:${BOTTOM}`,
  },
  close: {
    top: `${TOP} motion-on:starting:transform-none`,
    middle: 'opacity-0 motion-on:starting:opacity-100',
    bottom: `${BOTTOM} motion-on:starting:transform-none`,
  },
}

export const MenuIcon = ({ variant = 'menu' }: MenuIconProps) => (
  <svg
    data-variant={variant}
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
    <path className={`${line} ${lines[variant].top}`} d="M4 7h16" />
    <path className={`${line} ${lines[variant].middle}`} d="M4 12h16" />
    <path className={`${line} ${lines[variant].bottom}`} d="M4 17h16" />
  </svg>
)
