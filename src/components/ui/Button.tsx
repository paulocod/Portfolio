import { cva } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'
import { focusRing } from './styles'

export type ButtonVariant = 'primary' | 'secondary'

export type ButtonSize = 'md' | 'sm'

const button = cva(
  [
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-0 py-0 font-mono text-button tracking-button leading-none font-bold no-underline uppercase shadow-2',
    'transition-transform duration-160 ease-out motion-reduce:transition-none',
    'motion-on:not-disabled:hover:-translate-x-1 motion-on:not-disabled:hover:-translate-y-1',
    'motion-on:not-disabled:active:translate-x-1 motion-on:not-disabled:active:translate-y-1 not-disabled:active:shadow-none',
    'disabled:cursor-not-allowed disabled:border-bw disabled:border-dotted disabled:border-border disabled:bg-transparent disabled:text-text-2 disabled:shadow-none',
    focusRing,
  ],
  {
    variants: {
      variant: {
        primary: 'border-0 bg-accent text-on-accent',
        secondary: 'border-bw border-solid border-border bg-surface text-text',
      },
      size: {
        md: 'min-h-[52px] px-4',
        sm: 'min-h-[44px] px-3',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export const buttonClassName = (
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
): string => button({ variant, size })

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const Button = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    data-variant={variant}
    className={cn(buttonClassName(variant, size), className)}
    {...rest}
  />
)

export default Button
