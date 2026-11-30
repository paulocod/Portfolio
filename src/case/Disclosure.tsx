'use client'

import { type ReactNode, useEffect, useState } from 'react'

type Props = {
  id: string
  heading: string
  children: ReactNode
}

const Disclosure = ({ id, heading, children }: Props) => {
  const [open, setOpen] = useState(true)
  const titleId = `${id}-title`
  const panelId = `${id}-panel`

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === `#${id}`) setOpen(true)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [id])

  return (
    <section id={id} className="case-block" aria-labelledby={titleId}>
      <h2 id={titleId} className="case-block__heading">
        <button
          type="button"
          className="case-block__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{heading}</span>
          <span className="case-block__icon" aria-hidden="true">
            {open ? '−' : '+'}
          </span>
        </button>
      </h2>
      <div id={panelId} className="case-block__panel" hidden={!open}>
        {children}
      </div>
    </section>
  )
}

export default Disclosure
