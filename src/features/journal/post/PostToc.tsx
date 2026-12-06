'use client'

import { useEffect, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import type { Heading } from '@/features/journal/lib/outline'
import { ACCENT_LABEL } from '@/features/journal/post/styles'
import { activeSection } from '@/lib/utils/scrollSpy'

type Props = { items: readonly Heading[]; title: string }

const LINK = `ml-[calc(-1*var(--bw))] block border-l-bw border-solid border-transparent py-2 pr-0 pl-3 text-sm leading-[1.35] text-text-2 no-underline hover:text-accent-text aria-[current=location]:border-accent aria-[current=location]:text-text motion-on:transition-[color,border-left-color] motion-on:duration-200 motion-on:ease-out ${focusRing}`

const NESTED = 'pl-6'

const BOTTOM_TOLERANCE_PX = 2

const PostToc = ({ items, title }: Props) => {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const first = document.getElementById(items[0]?.id ?? '')
      const offset =
        (Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
        (first ? Number.parseFloat(getComputedStyle(first).scrollMarginTop) || 0 : 0)
      const tops = items.map(
        (item) =>
          document.getElementById(item.id)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY,
      )
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - BOTTOM_TOLERANCE_PX
      const index = activeSection(tops, window.innerHeight, atBottom, offset)
      if (index >= 0) setActive(items[index].id)
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== 0) cancelAnimationFrame(frame)
    }
  }, [items])

  return (
    <nav
      className="hidden laptop:flex laptop:flex-col laptop:border-l-bw laptop:border-solid laptop:border-divider"
      aria-label={title}
    >
      <p className={`${ACCENT_LABEL} laptop:pb-2 laptop:pl-3`} aria-hidden="true">
        {title}
      </p>
      <ol className="m-0 list-none p-0">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={item.depth === 3 ? `${LINK} ${NESTED}` : LINK}
              href={`#${item.id}`}
              data-depth={item.depth}
              aria-current={active === item.id ? 'location' : undefined}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default PostToc
