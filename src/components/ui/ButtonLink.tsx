import Link from 'next/link'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils/cn'
import Button, { type ButtonVariant, buttonClassName } from './Button'

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: ButtonVariant
  disabled?: boolean
  className?: string
}

const ButtonLink = ({
  variant = 'primary',
  disabled = false,
  prefetch = false,
  className,
  children,
  ...link
}: ButtonLinkProps) =>
  disabled ? (
    <Button variant={variant} className={className} aria-label={link['aria-label']} disabled>
      {children}
    </Button>
  ) : (
    <Link
      {...link}
      prefetch={prefetch}
      data-variant={variant}
      className={cn(buttonClassName(variant), className)}
    >
      {children}
    </Link>
  )

export default ButtonLink
