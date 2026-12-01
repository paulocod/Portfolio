import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './filter-chip.css'

type FilterChipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'className' | 'aria-pressed'
> & {
  pressed: boolean
  children: ReactNode
}

const FilterChip = ({ pressed, ...rest }: FilterChipProps) => (
  <button type="button" className="ui-chip" aria-pressed={pressed} {...rest} />
)

export default FilterChip
