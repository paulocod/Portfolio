'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { decideScenePlan, hasWebgl, type ScenePlan } from './capabilities'
import { mediaSource } from './media'

export type PlanOverride = ScenePlan | 'auto'

type Environment = {
  width: number
  webgl: boolean
}

type NavigatorWithMemory = Navigator & { deviceMemory?: number }

export const useMedia = (query: string): boolean => {
  const { subscribe, snapshot } = mediaSource(query)
  return useSyncExternalStore(subscribe, snapshot, () => false)
}

export const useReducedMotion = (): boolean => useMedia('(prefers-reduced-motion: reduce)')

export const useScenePlan = (override: PlanOverride = 'auto'): ScenePlan => {
  const reducedMotion = useReducedMotion()
  const coarsePointer = useMedia('(pointer: coarse)')
  const [environment, setEnvironment] = useState<Environment | null>(null)

  useEffect(() => {
    const read = () => setEnvironment({ width: window.innerWidth, webgl: hasWebgl(document) })
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])

  if (override !== 'auto') return override
  if (!environment) return 'static'
  return decideScenePlan({
    webgl: environment.webgl,
    reducedMotion,
    coarsePointer,
    width: environment.width,
    cores: navigator.hardwareConcurrency,
    memoryGb: (navigator as NavigatorWithMemory).deviceMemory,
  })
}
