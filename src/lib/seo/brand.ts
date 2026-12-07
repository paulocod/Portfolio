import { readDarkTokens } from '@/lib/theme/darkTokens'

export type BrandColors = {
  background: string
  accent: string
}

export const readBrandColors = (): BrandColors => {
  const { token } = readDarkTokens()
  return { background: token('bg'), accent: token('accent') }
}
