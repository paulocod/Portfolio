import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './button.css'

export type ButtonVariant = 'primary' | 'secondary'

export const buttonClassName = (variant: ButtonVariant = 'primary'): string =>
  `ui-button ui-button--${variant}`

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

const Button = ({ variant = 'primary', type = 'button', className, ...rest }: ButtonProps) => (
  <button
    type={type}
    className={className ? `${buttonClassName(variant)} ${className}` : buttonClassName(variant)}
    {...rest}
  />
)

export default Button
