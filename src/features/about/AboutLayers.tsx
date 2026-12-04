'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '../../lib/motion/hooks'
import { isStageVisible } from '../../lib/scene/orbit'
import { layerShiftY, normalizePointer, scrollProgress } from './layers'

const factor = (value: number): CSSProperties => ({ '--plane-factor': value }) as CSSProperties

const VARIABLES = ['--layer-x', '--layer-y'] as const

const AboutLayers = ({ children }: { children: ReactNode }) => {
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
      element.style.setProperty(
        '--layer-y',
        String(layerShiftY(y, scrollProgress(window.scrollY, range))),
      )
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
    <div ref={ref} className="about-layers">
      <div className="about-layer about-layer--grid" style={factor(0.1)} aria-hidden="true" />
      <div className="about-layer about-layer--shapes" style={factor(0.25)} aria-hidden="true" />
      <div className="about-layer about-layer--photo" style={factor(0.4)}>
        {children}
      </div>
    </div>
  )
}

export default AboutLayers
