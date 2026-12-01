import Link from 'next/link'
import type { ComponentProps } from 'react'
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
      className={className ? `${buttonClassName(variant)} ${className}` : buttonClassName(variant)}
    >
      {children}
    </Link>
  )

export default ButtonLink
