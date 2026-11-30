import type { ScenePlan } from '../motion/capabilities'
import type { QualityLevel } from '../motion/governor'

export type SceneStats = {
  plan: ScenePlan
  medianMs: number | null
  level: QualityLevel
  dpr: number
}

export type LivePlan = Exclude<ScenePlan, 'static'>
