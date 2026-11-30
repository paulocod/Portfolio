'use client'

import { useEffect, useState } from 'react'

type Item = { id: string; label: string }

type Props = {
  items: readonly Item[]
  title: string
}

const CaseNav = ({ items, title }: Props) => {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    for (const item of items) {
      const section = document.getElementById(item.id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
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
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default CaseNav
