import Link, { type LinkProps } from 'next/link'
import type { ReactNode } from 'react'
import Button, { type ButtonVariant, buttonClassName } from './Button'

type ButtonLinkProps = {
  href: LinkProps['href']
  variant?: ButtonVariant
  disabled?: boolean
  className?: string
  children: ReactNode
}

const ButtonLink = ({
  href,
  variant = 'primary',
  disabled = false,
  className,
  children,
}: ButtonLinkProps) =>
  disabled ? (
    <Button variant={variant} className={className} disabled>
      {children}
    </Button>
  ) : (
    <Link
      href={href}
      className={className ? `${buttonClassName(variant)} ${className}` : buttonClassName(variant)}
    >
      {children}
    </Link>
  )

export default ButtonLink
