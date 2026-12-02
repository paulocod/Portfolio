import type { ReactNode } from 'react'
import './tag.css'

type TagVariant = 'filled' | 'outline'

const Tag = ({ children, variant = 'filled' }: { children: ReactNode; variant?: TagVariant }) => (
  <span className={variant === 'outline' ? 'ui-tag ui-tag--outline' : 'ui-tag'}>{children}</span>
)

export default Tag
