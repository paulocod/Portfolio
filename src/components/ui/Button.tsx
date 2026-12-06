import { cva } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'
import { focusRing } from './styles'

export type ButtonVariant = 'primary' | 'secondary'

const button = cva(
  [
    'ui-button inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-0 px-4 py-0 font-mono text-button tracking-button leading-none font-bold no-underline uppercase shadow-2',
    'transition-transform duration-160 ease-out motion-reduce:transition-none',
    'motion-on:enabled:hover:-translate-x-1 motion-on:enabled:hover:-translate-y-1',
    'motion-on:enabled:active:translate-x-1 motion-on:enabled:active:translate-y-1 enabled:active:shadow-none',
    'disabled:cursor-not-allowed disabled:border-bw disabled:border-dotted disabled:border-border disabled:bg-transparent disabled:text-text-2 disabled:shadow-none',
    focusRing,
  ],
  {
    variants: {
      variant: {
        primary: 'border-0 bg-accent text-on-accent',
        secondary: 'border-bw border-solid border-border bg-surface text-text',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

export const buttonClassName = (variant: ButtonVariant = 'primary'): string => button({ variant })

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

const Button = ({ variant = 'primary', type = 'button', className, ...rest }: ButtonProps) => (
  <button
    type={type}
    data-variant={variant}
    className={cn(buttonClassName(variant), className)}
    {...rest}
  />
)

export default Button
