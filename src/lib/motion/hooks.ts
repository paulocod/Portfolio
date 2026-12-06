'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { getSafeStorage } from '@/lib/theme/safeStorage'
import {
  type DeviceProbe,
  hasWebgl,
  type PlanOverride,
  resolveScenePlan,
  type ScenePlan,
  WIDE_QUERY,
} from './capabilities'
import { mediaSource } from './media'
import { type MotionState, SYSTEM_MOTION_QUERY } from './motionState'
import { createMotionStore } from './motionStore'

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

let motionStore: ReturnType<typeof createMotionStore> | undefined

const getMotionStore = () =>
  (motionStore ??= createMotionStore(
    getSafeStorage(window),
    document,
    window.matchMedia(SYSTEM_MOTION_QUERY),
    window,
  ))

const SERVER_MOTION: MotionState = { system: false, paused: false, reduced: false }

const noop = () => {}

export const useMotion = (): { state: MotionState; toggle: () => void } => {
  const store = typeof window === 'undefined' ? undefined : getMotionStore()
  const state = useSyncExternalStore(
    (listener) => store?.subscribe(listener) ?? noop,
    () => store?.get() ?? SERVER_MOTION,
    () => SERVER_MOTION,
  )
  return { state, toggle: () => store?.toggle() }
}

export const useReducedMotion = (): boolean => useMotion().state.reduced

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
