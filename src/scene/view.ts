import type { ScenePlan } from '../motion/capabilities'
import type { QualityLevel } from '../motion/governor'
import { UNITS_PER_WORLD } from './isoGeometry'

export const SVG_WIDTH = 640

export const SVG_HEIGHT = 520

export const MAX_ZOOM = 1.5

export const ISO_PLANE_SCALE = Math.sqrt(2 / 3)

export const SVG_PX_PER_WORLD = UNITS_PER_WORLD / ISO_PLANE_SCALE

export const WORLD_PER_SVG_PX = 1 / SVG_PX_PER_WORLD

const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(1, zoom))

export const fitZoom = (width: number, height: number, zoom: number) =>
  Math.min(width / SVG_WIDTH, height / SVG_HEIGHT) * SVG_PX_PER_WORLD * clampZoom(zoom)

const FULL_DPR: Record<QualityLevel, number> = { high: 2, medium: 1.5, low: 1 }

const LITE_DPR: Record<QualityLevel, number> = { high: 1, medium: 1, low: 0.75 }

export const dprFor = (plan: ScenePlan, level: QualityLevel, deviceDpr: number) => {
  if (plan === 'full') return Math.min(deviceDpr, FULL_DPR[level])
  return LITE_DPR[level]
}
