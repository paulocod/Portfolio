export type Orbit = {
  yaw: number
  pitch: number
  lift: number
}

export const MAX_ORBIT_DEG = 8

export const MAX_LIFT_PX = 12

export const ORBIT_EASE = 0.08

const MAX_ORBIT_RAD = (MAX_ORBIT_DEG * Math.PI) / 180

const SETTLE_EPSILON = 1e-4

const clampUnit = (value: number) => Math.min(1, Math.max(-1, value))

export const pointerToOrbit = (x: number, y: number): Orbit => ({
  yaw: clampUnit(x) * MAX_ORBIT_RAD,
  pitch: clampUnit(y) * MAX_ORBIT_RAD,
  lift: (0 - clampUnit(y)) * MAX_LIFT_PX,
})

export const stepOrbit = (current: Orbit, target: Orbit, ease = ORBIT_EASE): Orbit => ({
  yaw: current.yaw + (target.yaw - current.yaw) * ease,
  pitch: current.pitch + (target.pitch - current.pitch) * ease,
  lift: current.lift + (target.lift - current.lift) * ease,
})

export const withScroll = (target: Orbit, scroll: number): Orbit => ({
  ...target,
  lift: Math.min(
    MAX_LIFT_PX,
    Math.max(-MAX_LIFT_PX, target.lift + Math.min(1, Math.max(0, scroll)) * MAX_LIFT_PX),
  ),
})

export const isStageVisible = (rect: { top: number; bottom: number }, viewportHeight: number) =>
  rect.bottom >= 0 && rect.top <= viewportHeight

export const isSettled = (current: Orbit, target: Orbit) =>
  Math.abs(target.yaw - current.yaw) < SETTLE_EPSILON &&
  Math.abs(target.pitch - current.pitch) < SETTLE_EPSILON &&
  Math.abs(target.lift - current.lift) < SETTLE_EPSILON
