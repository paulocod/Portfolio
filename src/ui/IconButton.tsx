import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './icon-button.css'

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'className' | 'children' | 'aria-label' | 'title'
> & {
  label: string
  icon: ReactNode
}

const IconButton = ({ label, icon, ...rest }: IconButtonProps) => (
  <button type="button" className="ui-icon-button" aria-label={label} title={label} {...rest}>
    <span className="ui-icon-button__icon" aria-hidden="true">
      {icon}
    </span>
  </button>
)

export default IconButton
