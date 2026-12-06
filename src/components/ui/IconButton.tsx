import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'
import { colorTransition, focusRing } from './styles'

const button = cn(
  'ui-icon-button group inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-0 border-bw border-solid border-border bg-surface p-0 text-text',
  'pointer-coarse:min-h-[44px] pointer-coarse:min-w-[44px]',
  'disabled:cursor-not-allowed disabled:border-dotted disabled:bg-transparent disabled:text-text-2',
  'enabled:not-aria-pressed:hover:bg-elevated enabled:active:bg-text enabled:active:text-bg aria-pressed:bg-text aria-pressed:text-bg',
  colorTransition,
  focusRing,
)

const icon = 'ui-icon-button__icon inline-flex [&_svg]:size-[18px]'

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'children' | 'aria-label' | 'title'
> & {
  label: string
  icon: ReactNode
  className?: string
}

const IconButton = ({ label, icon: glyph, className, ...rest }: IconButtonProps) => (
  <button
    type="button"
    className={cn(button, className)}
    aria-label={label}
    title={label}
    {...rest}
  >
    <span className={icon} aria-hidden="true">
      {glyph}
    </span>
  </button>
)

export default IconButton
