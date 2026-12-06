'use client'

import { useInView } from 'motion/react'
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/motion/hooks'
import { revealPhase } from '@/lib/reveal/phase'

const ROOT_MARGIN = '0px 0px -15% 0px'

const TrajectoryTrack = ({ stops, children }: { stops: number; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const seen = useInView(ref, { once: true, margin: ROOT_MARGIN })

  useEffect(() => {
    setMounted(true)
  }, [])

  const phase = revealPhase({ reducedMotion, measured: mounted, revealed: seen })

  return (
    <div
      ref={ref}
      className="group/track relative [--dot:22px] [--stops:4]"
      style={{ '--stops': stops } as CSSProperties}
      data-state={phase}
    >
      {children}
    </div>
  )
}

export default TrajectoryTrack
