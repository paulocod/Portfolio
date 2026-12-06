const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const normalizePointer = (position: number, size: number) =>
  size > 0 ? clamp((position / size) * 2 - 1, -1, 1) : 0

export const scrollProgress = (scrollY: number, range: number) =>
  range > 0 ? clamp(scrollY / range, 0, 1) : 0

export const layerShiftY = (pointerY: number, progress: number) => clamp(pointerY + progress, -1, 1)

export const PLANE_RANGE = 100

const SMOOTHING_MS = 90

const SETTLE_EPSILON = 0.001

export const approach = (current: number, target: number, elapsedMs: number) =>
  current + (target - current) * (1 - Math.exp(-elapsedMs / SMOOTHING_MS))

export const isSettled = (current: number, target: number) =>
  Math.abs(target - current) < SETTLE_EPSILON

const pixels = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  return rounded === 0 ? 0 : rounded
}

export const planeTransform = (x: number, y: number, factor: number) =>
  `translate3d(${pixels(x * PLANE_RANGE * factor)}px, ${pixels(y * PLANE_RANGE * factor)}px, 0px)`
