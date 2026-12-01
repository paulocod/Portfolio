import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './filter-chip.css'

type FilterChipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'className' | 'aria-pressed'
> & {
  pressed: boolean
  type?: 'button' | 'submit'
  children: ReactNode
}

const FilterChip = ({ pressed, type = 'button', ...rest }: FilterChipProps) => (
  <button type={type} className="ui-chip" aria-pressed={pressed} {...rest} />
)

export default FilterChip
