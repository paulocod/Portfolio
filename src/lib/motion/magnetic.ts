export const MAGNETIC_RADIUS_PX = 80

export const MAGNETIC_MAX_PX = 12

const PULL = 0.35

export type Point = { x: number; y: number }

export type Rect = { left: number; top: number; width: number; height: number }

export type MagneticOptions = { radius: number; max: number }

export const magneticOffset = (
  pointer: Point,
  rect: Rect,
  { radius, max }: MagneticOptions,
): Point => {
  const dx = pointer.x - (rect.left + rect.width / 2)
  const dy = pointer.y - (rect.top + rect.height / 2)
  const edgeX = Math.max(Math.abs(dx) - rect.width / 2, 0)
  const edgeY = Math.max(Math.abs(dy) - rect.height / 2, 0)
  if (Math.hypot(edgeX, edgeY) > radius) return { x: 0, y: 0 }
  const distance = Math.hypot(dx, dy)
  if (distance === 0) return { x: 0, y: 0 }
  const pull = Math.min(max, distance * PULL)
  return { x: (dx / distance) * pull, y: (dy / distance) * pull }
}
