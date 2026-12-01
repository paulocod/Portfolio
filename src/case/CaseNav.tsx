'use client'

import { useEffect, useState } from 'react'
import { activeSection } from './spy'
import '../motion/side-index.css'

type Item = { id: string; number: string; label: string }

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
    <nav className="case-nav" aria-label={title}>
      <p className="case-nav__title" aria-hidden="true">
        {title}
      </p>
      <ol className="case-nav__list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className="case-nav__link"
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
            >
              <b className="case-nav__number">{item.number}</b> {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default CaseNav
