import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils/cn'
import { dotGrid } from './styles'

type Props = Omit<HTMLAttributes<HTMLElement>, 'className'> & {
  labelledBy: string
  dots: 'always' | 'laptop'
  className?: string
}

const PageHero = ({ labelledBy, dots, className, children, ...rest }: Props) => (
  <section
    className="relative overflow-hidden border-b-bw border-solid border-divider bg-bg text-text"
    aria-labelledby={labelledBy}
    {...rest}
  >
    <div className={cn(dotGrid, dots === 'laptop' && 'hidden laptop:block')} aria-hidden="true" />
    <div className={cn('page-container relative', className)}>{children}</div>
  </section>
)

export default PageHero
