import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

const DOT = {
  tablet: 'tablet:block',
  laptop: 'laptop:block',
} as const

const GAP = {
  tablet: 'tablet:gap-3',
  laptop: 'laptop:gap-3',
} as const

type Props = {
  from: keyof typeof DOT
  className?: string
  children: ReactNode
}

const Eyebrow = ({ from, className, children }: Props) => (
  <p
    className={cn(
      'm-0 flex items-center gap-2 font-mono text-label tracking-label text-text-2 uppercase',
      GAP[from],
      className,
    )}
  >
    <span
      className={cn('hidden size-[12px] flex-none rounded-full bg-accent', DOT[from])}
      aria-hidden="true"
    />
    {children}
  </p>
)

export default Eyebrow
