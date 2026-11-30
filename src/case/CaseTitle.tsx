'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { titleTurn } from './turn'

const CaseTitle = ({ title }: { title: string }) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const element = titleRef.current
    if (reducedMotion || !element) return
    const hero = element.closest('.case-hero')
    let frame = 0
    const update = () => {
      frame = 0
      const range = hero?.getBoundingClientRect().height ?? 0
      element.style.setProperty('--case-turn', String(titleTurn(window.scrollY, range)))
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
      element.style.removeProperty('--case-turn')
    }
  }, [reducedMotion])

  return (
    <h1 ref={titleRef} id="case-title" className="case-hero__title">
      {title}
    </h1>
  )
}

export default CaseTitle
