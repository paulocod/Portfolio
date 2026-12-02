export const MAX_ACTIVE_GAP_MS = 250

export const createFrameSampler = (window = 30) => {
  let samples: number[] = []

  return {
    push(frameMs: number) {
      if (!(frameMs > 0) || frameMs > MAX_ACTIVE_GAP_MS) return false
      samples = [...samples, frameMs].slice(-window)
      return true
    },
    median(): number | null {
      if (samples.length === 0) return null
      const sorted = [...samples].sort((x, y) => x - y)
      return sorted[Math.floor(sorted.length / 2)]
    },
  }
}
