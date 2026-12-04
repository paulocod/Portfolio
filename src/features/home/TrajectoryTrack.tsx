'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../lib/motion/hooks'
import { revealPhase } from '../../lib/reveal/phase'
import { useInViewOnce } from '../../lib/reveal/useInViewOnce'

const TrajectoryTrack = ({ stops, children }: { stops: number; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const seen = useInViewOnce(ref, mounted && !reducedMotion)

  useEffect(() => {
    setMounted(true)
  }, [])

  const phase = revealPhase({ reducedMotion, measured: mounted, revealed: seen })

  return (
    <div
      ref={ref}
      className="trajectory__track"
      style={{ '--stops': stops } as CSSProperties}
      data-state={phase}
    >
      {children}
    </div>
  )
}

export default TrajectoryTrack
