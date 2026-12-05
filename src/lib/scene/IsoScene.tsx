'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PlanOverride } from '@/lib/motion/capabilities'
import { useScenePlan } from '@/lib/motion/hooks'
import IsoFallback from './IsoFallback'
import SceneBoundary from './SceneBoundary'
import './scene.css'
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
    <div ref={stageRef} className="iso-stage" data-plan={resolved}>
      <div className="iso-stage__fallback">
        <IsoFallback label={label} />
      </div>
      {resolved !== 'static' && !failed && (
        <div className="iso-stage__canvas" aria-hidden="true">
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
