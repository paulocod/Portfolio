const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const normalizePointer = (position: number, size: number) =>
  size > 0 ? clamp((position / size) * 2 - 1, -1, 1) : 0

export const scrollProgress = (scrollY: number, range: number) =>
  range > 0 ? clamp(scrollY / range, 0, 1) : 0

export const layerShiftY = (pointerY: number, progress: number) => clamp(pointerY + progress, -1, 1)
