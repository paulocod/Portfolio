'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { revealPhase } from '../reveal/phase'
import { useInViewOnce } from '../reveal/useInViewOnce'

const TrajectoryTrack = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const seen = useInViewOnce(ref, mounted && !reducedMotion)

  useEffect(() => {
    setMounted(true)
  }, [])

  const phase = revealPhase({ reducedMotion, measured: mounted, revealed: seen })

  return (
    <div ref={ref} className="trajectory__track" data-state={phase}>
      {children}
    </div>
  )
}

export default TrajectoryTrack
