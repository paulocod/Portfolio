import { readTokens } from '../styles/parseTokens'

export type BrandColors = {
  background: string
  accent: string
}

export const readBrandColors = (): BrandColors => {
  const { base, dark } = readTokens()
  const tokens: Record<string, string> = { ...base, ...dark }
  const token = (name: string) => {
    const value = tokens[name]
    if (!value) throw new Error(`token --${name} ausente`)
    return value
  }
  return { background: token('bg'), accent: token('accent') }
}
