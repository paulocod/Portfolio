'use client'

import { useEffect, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import { activeSection } from '@/lib/utils/scrollSpy'

type Item = { id: string; label: string }

type Props = {
  items: readonly Item[]
  title: string
}

const BOTTOM_TOLERANCE_PX = 2

const CaseNav = ({ items, title }: Props) => {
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
    <nav className="hidden laptop:flex laptop:flex-col" aria-label={title}>
      <p
        className="m-0 pb-2 pl-3 font-mono text-label tracking-label text-accent-text uppercase"
        aria-hidden="true"
      >
        {title}
      </p>
      <ol className="m-0 flex list-none flex-col border-l-bw border-solid border-divider p-0">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={`-ml-(--bw) flex gap-2 border-l-bw border-solid border-transparent py-2 pl-3 font-mono text-label tracking-button text-text-2 uppercase no-underline hover:text-text motion-on:transition-[color,border-left-color] motion-on:duration-200 motion-on:ease-out aria-[current=location]:border-accent aria-[current=location]:text-text ${focusRing}`}
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default CaseNav
