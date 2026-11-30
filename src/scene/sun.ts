const clamp = (value: number) => Math.min(1, Math.max(0, value))

export const SUN_RADIUS = 96

export const SUN_REFERENCE: readonly [number, number] = [210, 170]

export const SUN_ARC_CENTER: readonly [number, number] = [346, 300]

export const SUN_ARC_START_DEG = 160

export const SUN_ARC_END_DEG = 20

export const SUN_DROP = 142

const ARC_RADIUS = Math.hypot(
  SUN_REFERENCE[0] - SUN_ARC_CENTER[0],
  SUN_REFERENCE[1] - SUN_ARC_CENTER[1],
)

const REFERENCE_DEG =
  (Math.atan2(SUN_ARC_CENTER[1] - SUN_REFERENCE[1], SUN_REFERENCE[0] - SUN_ARC_CENTER[0]) * 180) /
  Math.PI

export const DEFAULT_SUN =
  (SUN_ARC_START_DEG - REFERENCE_DEG) / (SUN_ARC_START_DEG - SUN_ARC_END_DEG)

export const sunScreen = (position: number, rise: number): [number, number] => {
  const deg = SUN_ARC_START_DEG + (SUN_ARC_END_DEG - SUN_ARC_START_DEG) * clamp(position)
  const angle = (deg * Math.PI) / 180
  return [
    SUN_ARC_CENTER[0] + ARC_RADIUS * Math.cos(angle),
    SUN_ARC_CENTER[1] - ARC_RADIUS * Math.sin(angle) + (1 - clamp(rise)) * SUN_DROP,
  ]
}
