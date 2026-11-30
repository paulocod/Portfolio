export type QualityLevel = 'high' | 'medium' | 'low'

export interface GovernorOptions {
  budgetMs?: number
  window?: number
  tolerance?: number
}

const ORDER: QualityLevel[] = ['high', 'medium', 'low']

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

export const createQualityGovernor = ({
  budgetMs = 16,
  window = 30,
  tolerance = 1.25,
}: GovernorOptions = {}) => {
  let index = 0
  let samples: number[] = []

  return {
    push(frameMs: number) {
      if (!Number.isFinite(frameMs) || frameMs < 0) return
      samples.push(frameMs)
      if (samples.length < window) return
      const typical = median(samples)
      samples = []
      if (typical > budgetMs * tolerance && index < ORDER.length - 1) index += 1
    },
    level: (): QualityLevel => ORDER[index],
  }
}
