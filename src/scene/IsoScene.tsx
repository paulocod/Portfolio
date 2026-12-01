'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PlanOverride } from '../motion/capabilities'
import { useScenePlan } from '../motion/hooks'
import IsoFallback from './IsoFallback'
import SceneBoundary from './SceneBoundary'
import './scene.css'
import { DEFAULT_SUN } from './sun'
import type { SceneStats } from './types'

const IsoCanvas = dynamic(() => import('./IsoCanvas'), { ssr: false })

type Props = {
  label: string
  intro?: boolean
  zoom?: number
  sun?: number
  rise?: number
  scroll?: number
  plan?: PlanOverride
  onStats?: (stats: SceneStats) => void
}

const IsoScene = ({
  label,
  intro = true,
  zoom = 1,
  sun = DEFAULT_SUN,
  rise = 1,
  scroll = 0,
  plan = 'auto',
  onStats,
}: Props) => {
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
        <IsoFallback label={label} zoom={zoom} sun={sun} rise={rise} />
      </div>
      {resolved !== 'static' && !failed && (
        <div className="iso-stage__canvas" aria-hidden="true">
          <SceneBoundary
            onError={() => {
              setAppear(0)
              setFailed(true)
            }}
          >
            <IsoCanvas
              plan={resolved}
              intro={intro}
              zoom={zoom}
              sun={sun}
              rise={rise}
              scroll={scroll}
              onAppear={setAppear}
              onStats={onStats}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  )
}

export default IsoScene
