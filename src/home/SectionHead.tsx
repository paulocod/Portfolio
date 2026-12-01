import Link from 'next/link'
import type { ReactNode } from 'react'
import './home-section.css'

type SectionHeadProps = {
  id: string
  title: ReactNode
  eyebrow: string
  jp?: string
  href: string
  linkLabel: string
}

const SectionHead = ({ id, title, eyebrow, jp, href, linkLabel }: SectionHeadProps) => (
  <header className="home-head">
    <h2 id={id} className="home-head__title">
      {title}
    </h2>
    <div className="home-head__aside">
      <p className="home-head__eyebrow">
        {eyebrow}
        {jp ? (
          <>
            {' · '}
            <span lang="ja">{jp}</span>
          </>
        ) : null}
      </p>
      <Link className="home-head__link" href={href} prefetch={false}>
        <span className="home-head__link-text">
          {linkLabel} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  </header>
)

export default SectionHead
