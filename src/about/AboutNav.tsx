'use client'

import { useEffect, useRef, useState } from 'react'
import { activeSection } from '../case/spy'

type Item = { id: string; label: string }

type Props = {
  items: readonly Item[]
  label: string
}

const BOTTOM_TOLERANCE_PX = 2

const AboutNav = ({ items, label }: Props) => {
  const [active, setActive] = useState(items[0]?.id)
  const list = useRef<HTMLOListElement>(null)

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

  useEffect(() => {
    const element = list.current
    const link = element?.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (!element || !link || element.scrollWidth <= element.clientWidth) return
    element.scrollLeft = link.offsetLeft - element.offsetLeft
  }, [active])

  return (
    <nav className="about-nav" aria-label={label}>
      <ol ref={list} className="about-nav__list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className="about-nav__link"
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
