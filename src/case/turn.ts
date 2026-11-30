export const MAX_TURN_DEG = 18

export const titleTurn = (scrollY: number, range: number) =>
  range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0
