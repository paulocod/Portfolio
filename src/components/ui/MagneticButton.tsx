'use client'

import { useMotionValue, useSpring } from 'motion/react'
import * as m from 'motion/react-m'
import { type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '@/lib/motion/hooks'
import { MAGNETIC_MAX_PX, MAGNETIC_RADIUS_PX, magneticOffset } from '@/lib/motion/magnetic'
import { pointerMotionEnabled } from '@/lib/motion/pointerMotion'
import { cn } from '@/lib/utils/cn'

const POINTERS = ['mouse', 'pen']

const SPRING = { stiffness: 220, damping: 16, mass: 0.7 }

type Props = { children: ReactNode; className?: string; innerClassName?: string }

const MagneticButton = ({ children, className, innerClassName }: Props) => {
  const outerRef = useRef<HTMLSpanElement>(null)
  const finePointer = useMedia('(pointer: fine)')
  const reducedMotion = useReducedMotion()
  const enabled = pointerMotionEnabled({ finePointer, reducedMotion })
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, SPRING)
  const springY = useSpring(y, SPRING)

  useEffect(() => {
    const outer = outerRef.current
    if (!enabled || !outer) return
    const release = () => {
      x.set(0)
      y.set(0)
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!POINTERS.includes(event.pointerType)) return
      const offset = magneticOffset(
        { x: event.clientX, y: event.clientY },
        outer.getBoundingClientRect(),
        { radius: MAGNETIC_RADIUS_PX, max: MAGNETIC_MAX_PX },
      )
      x.set(offset.x)
      y.set(offset.y)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', release)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', release)
      release()
      springX.jump(0)
      springY.jump(0)
    }
  }, [enabled, x, y, springX, springY])

  return (
    <span ref={outerRef} className={cn('inline-block', className)} data-magnetic>
      <m.span
        className={cn('inline-block will-change-transform', innerClassName)}
        style={{ x: springX, y: springY }}
      >
        {children}
      </m.span>
    </span>
  )
}

export default MagneticButton
