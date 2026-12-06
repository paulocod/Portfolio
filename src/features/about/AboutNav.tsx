'use client'

import { useEffect, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import { activeSection } from '@/lib/utils/scrollSpy'

type Item = { id: string; label: string }

type Props = {
  items: readonly Item[]
  label: string
}

const BOTTOM_TOLERANCE_PX = 2

const AboutNav = ({ items, label }: Props) => {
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
      className="hidden min-[1366px]:sticky min-[1366px]:top-4 min-[1366px]:flex min-[1366px]:flex-col min-[1366px]:gap-2 min-[1366px]:font-mono min-[1366px]:text-[0.75rem] min-[1366px]:tracking-label min-[1366px]:uppercase"
      aria-label={label}
    >
      <p className="m-0 list-none p-0 text-accent-text" aria-hidden="true">
        {label}
      </p>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={`text-text-2 no-underline hover:text-text motion-on:transition-[color,border-left-color] motion-on:duration-200 motion-on:ease-out aria-[current=location]:text-text pointer-coarse:flex pointer-coarse:min-h-[44px] pointer-coarse:items-center ${focusRing}`}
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

export default AboutNav
