'use client'

import { type CSSProperties, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '../motion/hooks'
import { isStageVisible } from '../scene/orbit'
import { normalizePointer, scrollProgress } from './layers'

const factor = (value: number): CSSProperties => ({ '--plane-factor': value }) as CSSProperties

const VARIABLES = ['--layer-x', '--layer-y', '--layer-scroll'] as const

const AboutLayers = () => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const finePointer = useMedia('(pointer: fine)')

  useEffect(() => {
    const element = ref.current
    if (reducedMotion || !element) return
    const hero = element.closest('.about-hero')
    let frame = 0
    let x = 0
    let y = 0

    const update = () => {
      frame = 0
      if (!isStageVisible(element.getBoundingClientRect(), window.innerHeight)) return
      const range = hero?.getBoundingClientRect().height ?? 0
      element.style.setProperty('--layer-x', String(x))
      element.style.setProperty('--layer-y', String(y))
      element.style.setProperty('--layer-scroll', String(scrollProgress(window.scrollY, range)))
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }
    const onPointer = (event: PointerEvent) => {
      x = normalizePointer(event.clientX, window.innerWidth)
      y = normalizePointer(event.clientY, window.innerHeight)
      schedule()
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pointermove', onPointer)
      if (frame !== 0) cancelAnimationFrame(frame)
      for (const name of VARIABLES) element.style.removeProperty(name)
    }
  }, [reducedMotion, finePointer])

  return (
    <div ref={ref} className="about-layers" aria-hidden="true">
      <div className="about-layer about-layer--grid" style={factor(0.1)} />
      <div className="about-layer about-layer--shapes" style={factor(0.25)} />
      <div className="about-layer about-layer--art" style={factor(0.4)}>
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" tabIndex={-1}>
          <circle cx="100" cy="100" r="70" className="about-layer__ring" />
          <circle cx="100" cy="100" r="40" className="about-layer__core" />
        </svg>
      </div>
    </div>
  )
}

export default AboutLayers
