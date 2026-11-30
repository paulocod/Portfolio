'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  type DeviceProbe,
  hasWebgl,
  type PlanOverride,
  resolveScenePlan,
  type ScenePlan,
  WIDE_QUERY,
} from './capabilities'
import { mediaSource } from './media'

type NavigatorWithMemory = Navigator & { deviceMemory?: number }

const readProbe = (): DeviceProbe => ({
  webgl: hasWebgl(document),
  cores: navigator.hardwareConcurrency,
  memoryGb: (navigator as NavigatorWithMemory).deviceMemory,
})

export const useMedia = (query: string): boolean => {
  const { subscribe, snapshot } = mediaSource(query)
  return useSyncExternalStore(subscribe, snapshot, () => false)
}

export const useReducedMotion = (): boolean => useMedia('(prefers-reduced-motion: reduce)')

export const useScenePlan = (override: PlanOverride = 'auto'): ScenePlan => {
  const reducedMotion = useReducedMotion()
  const coarsePointer = useMedia('(pointer: coarse)')
  const wide = useMedia(WIDE_QUERY)
  const [probe, setProbe] = useState<DeviceProbe | null>(null)

  useEffect(() => {
    setProbe(readProbe())
  }, [])

  return resolveScenePlan({ override, probe, reducedMotion, coarsePointer, wide })
}
