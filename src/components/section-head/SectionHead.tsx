import Link from 'next/link'
import type { ReactNode } from 'react'
import { focusRing } from '@/components/ui/styles'
import { cn } from '@/lib/utils/cn'

export const sectionClassName =
  'border-b-bw border-solid border-divider bg-bg py-5 text-text laptop:py-7'

const link = cn(
  'group inline-flex min-h-[44px] items-center font-mono text-sm font-bold tracking-button text-text no-underline uppercase',
  focusRing,
)

type SectionHeadProps = {
  id: string
  title: ReactNode
  eyebrow: string
  jp: string
  href: string
  linkLabel: string
}

const SectionHead = ({ id, title, eyebrow, jp, href, linkLabel }: SectionHeadProps) => (
  <header className="flex flex-col gap-2 pb-3 laptop:flex-row laptop:items-end laptop:justify-between laptop:pb-4">
    <h2
      id={id}
      className="m-0 font-display text-h1 leading-[0.92] font-bold tracking-[-0.04em] uppercase [&>span]:block"
    >
      {title}
    </h2>
    <div className="hidden flex-col items-start gap-2 laptop:flex laptop:max-w-[320px] laptop:items-end laptop:text-right">
      <p className="m-0 font-mono text-label tracking-label text-text-2 uppercase">
        {eyebrow} · <span lang="ja">{jp}</span>
      </p>
      <Link className={link} href={href} prefetch={false}>
        <span className="border-b-bw border-solid border-accent pb-1 group-hover:border-text">
          {linkLabel} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  </header>
)

export default SectionHead
