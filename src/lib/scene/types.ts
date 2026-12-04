import type { ScenePlan } from '@/lib/motion/capabilities'
import type { QualityLevel } from '@/lib/motion/governor'

export type SceneStats = {
  plan: ScenePlan
  medianMs: number | null
  level: QualityLevel
  dpr: number
}

export type LivePlan = Exclude<ScenePlan, 'static'>
