'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/hooks'
import { cn } from '@/lib/utils/cn'
import {
  advanceAngle,
  edgesPath,
  HOVER_DEG_PER_S,
  IDLE_DEG_PER_S,
  STATIC_ANGLE,
  stepSpeed,
} from './wireframe'

const MAX_FRAME_S = 0.1

const Wireframe = ({ className }: { className?: string }) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const svg = svgRef.current
    const path = pathRef.current
    if (reducedMotion || !svg || !path) return
    const card = svg.closest('[data-wireframe-card]') ?? svg
    let angle = STATIC_ANGLE
    let speed = IDLE_DEG_PER_S
    let target = IDLE_DEG_PER_S
    let last = 0
    let frame = 0

    const tick = (now: number) => {
      const seconds = last === 0 ? 0 : Math.min((now - last) / 1000, MAX_FRAME_S)
      last = now
      speed = stepSpeed(speed, target, seconds)
      angle = advanceAngle(angle, speed, seconds)
      path.setAttribute('d', edgesPath(angle))
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (frame === 0) frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }
    const fast = () => {
      target = HOVER_DEG_PER_S
    }
    const slow = () => {
      if (!card.matches(':hover, :focus-visible')) target = IDLE_DEG_PER_S
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start()
      else stop()
    })
    observer.observe(svg)
    card.addEventListener('pointerenter', fast)
    card.addEventListener('pointerleave', slow)
    card.addEventListener('focusin', fast)
    card.addEventListener('focusout', slow)

    return () => {
      observer.disconnect()
      stop()
      path.setAttribute('d', edgesPath(STATIC_ANGLE))
      card.removeEventListener('pointerenter', fast)
      card.removeEventListener('pointerleave', slow)
      card.removeEventListener('focusin', fast)
      card.removeEventListener('focusout', slow)
    }
  }, [reducedMotion])

  return (
    <svg
      ref={svgRef}
      className={cn('flex-none text-text', className)}
      data-wireframe
      viewBox="0 0 96 96"
      aria-hidden="true"
      focusable="false"
      tabIndex={-1}
    >
      <path
        ref={pathRef}
        d={edgesPath(STATIC_ANGLE)}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export default Wireframe
