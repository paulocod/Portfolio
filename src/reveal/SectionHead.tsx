'use client'

import { useRef } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { headPhase } from './phase'
import RevealTitle from './RevealTitle'
import { useInViewOnce } from './useInViewOnce'

type Props = {
  number: string
  title: string
  as?: 'h1' | 'h2' | 'h3'
  id?: string
  titleClassName?: string
}

const SectionHead = ({ number, title, as = 'h2', id, titleClassName }: Props) => {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const seen = useInViewOnce(ref, !reducedMotion)
  const phase = headPhase({ reducedMotion, seen })

  return (
    <header ref={ref} id={id} className="section-head" data-state={phase}>
      <div className="section-head__rule" aria-hidden="true">
        <span className="section-head__number">{number}</span>
        <span className="section-head__line" />
      </div>
      <RevealTitle as={as} text={title} className={titleClassName} />
    </header>
  )
}

export default SectionHead
