'use client'

import { type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from './hooks'
import { createMagnet } from './magnetController'
import { pointerMotionEnabled } from './pointerMotion'

const MagneticButton = ({ children }: { children: ReactNode }) => {
  const outerRef = useRef<HTMLSpanElement>(null)
  const innerRef = useRef<HTMLSpanElement>(null)
  const finePointer = useMedia('(pointer: fine)')
  const reducedMotion = useReducedMotion()
  const enabled = pointerMotionEnabled({ finePointer, reducedMotion })

  useEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!enabled || !outer || !inner) return
    const magnet = createMagnet({ target: outer, inner })
    window.addEventListener('pointermove', magnet.onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', magnet.release)
    return () => {
      window.removeEventListener('pointermove', magnet.onPointerMove)
      document.documentElement.removeEventListener('pointerleave', magnet.release)
      magnet.reset()
    }
  }, [enabled])

  return (
    <span ref={outerRef} className="magnetic">
      <span ref={innerRef} className="magnetic__inner">
        {children}
      </span>
    </span>
  )
}

export default MagneticButton
