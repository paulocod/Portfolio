import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'
import { colorTransition, focusRing } from './styles'

const chip = cn(
  'ui-chip inline-flex cursor-pointer items-center justify-center gap-2 rounded-0 border-bw border-solid border-border bg-transparent px-3 py-2 font-mono text-label leading-label font-bold text-text uppercase',
  'pointer-coarse:min-h-[44px]',
  'enabled:not-aria-pressed:hover:bg-elevated enabled:not-aria-pressed:active:bg-surface enabled:aria-pressed:border-text enabled:aria-pressed:bg-text enabled:aria-pressed:text-bg',
  'disabled:cursor-not-allowed disabled:border-dotted disabled:bg-transparent disabled:text-text-2 disabled:aria-pressed:shadow-[inset_0_calc(var(--bw)*-2)_0_var(--text-2)]',
  colorTransition,
  focusRing,
)

type FilterChipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'className' | 'aria-pressed'
> & {
  pressed: boolean
  type?: 'button' | 'submit'
  children: ReactNode
}

const FilterChip = ({ pressed, type = 'button', ...rest }: FilterChipProps) => (
  <button type={type} className={chip} aria-pressed={pressed} {...rest} />
)

export default FilterChip
