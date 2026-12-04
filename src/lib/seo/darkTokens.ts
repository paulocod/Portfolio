import { readTokens } from '../../styles/parseTokens'

export type DarkTokens = {
  tokens: Record<string, string>
  token: (name: string) => string
}

export const readDarkTokens = (): DarkTokens => {
  const { base, dark } = readTokens()
  const tokens: Record<string, string> = { ...base, ...dark }
  const token = (name: string) => {
    const value = tokens[name]
    if (!value) throw new Error(`token --${name} ausente`)
    return value
  }
  return { tokens, token }
}
