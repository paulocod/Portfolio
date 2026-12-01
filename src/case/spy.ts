const READING_LINE = 0.3

const ANCHOR_TOLERANCE_PX = 2

export const activeSection = (
  tops: readonly number[],
  viewportHeight: number,
  atBottom: boolean,
  anchorOffset?: number,
): number => {
  if (tops.length === 0) return -1
  if (anchorOffset !== undefined) {
    const atAnchor = tops.findIndex((top) => Math.abs(top - anchorOffset) <= ANCHOR_TOLERANCE_PX)
    if (atAnchor >= 0) return atAnchor
  }
  if (atBottom) return tops.length - 1
  const anchored = tops.findIndex((top) => Math.abs(top) <= ANCHOR_TOLERANCE_PX)
  if (anchored >= 0) return anchored
  const line = viewportHeight * READING_LINE
  let active = 0
  for (let index = 0; index < tops.length; index += 1) {
    if (tops[index] <= line) active = index
  }
  return active
}
