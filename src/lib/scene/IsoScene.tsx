'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PlanOverride } from '@/lib/motion/capabilities'
import { useScenePlan } from '@/lib/motion/hooks'
import IsoFallback from './IsoFallback'
import SceneBoundary from './SceneBoundary'
import type { SceneStats } from './types'

const IsoCanvas = dynamic(() => import('./IsoCanvas'), { ssr: false })

type Props = {
  label: string
  intro?: boolean
  plan?: PlanOverride
  onStats?: (stats: SceneStats) => void
}

const IsoScene = ({ label, intro = true, plan = 'auto', onStats }: Props) => {
  const resolved = useScenePlan(plan)
  const stageRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  const setAppear = useCallback((value: number) => {
    stageRef.current?.style.setProperty('--iso-appear', String(value))
  }, [])

  useEffect(() => {
    if (resolved === 'static') setAppear(0)
  }, [resolved, setAppear])

  return (
    <div
      ref={stageRef}
      className="group/stage relative aspect-[640/520] w-full"
      data-plan={resolved}
    >
      <div className="absolute inset-0 opacity-[calc(1_-_var(--iso-appear,0))] group-data-[plan=static]/stage:opacity-100">
        <IsoFallback label={label} />
      </div>
      {resolved !== 'static' && !failed && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[var(--iso-appear,0)]"
          aria-hidden="true"
        >
          <SceneBoundary
            onError={() => {
              setAppear(0)
              setFailed(true)
            }}
          >
            <IsoCanvas plan={resolved} intro={intro} onAppear={setAppear} onStats={onStats} />
          </SceneBoundary>
        </div>
      )}
    </div>
  )
}

export default IsoScene
