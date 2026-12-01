import { readSceneColors, type SceneColors } from '../scene/sceneColors'
import { readTokens } from '../styles/parseTokens'

export type OgColors = {
  bg: string
  text: string
  text2: string
  line: string
  accent: string
  scene: SceneColors
}

export const readOgColors = (): OgColors => {
  const { base, dark } = readTokens()
  const tokens: Record<string, string> = { ...base, ...dark }
  const token = (name: string) => {
    const value = tokens[name]
    if (!value) throw new Error(`token --${name} ausente`)
    return value
  }
  return {
    bg: token('bg'),
    text: token('text'),
    text2: token('text-2'),
    line: token('divider'),
    accent: token('accent'),
    scene: readSceneColors({ getPropertyValue: (name) => tokens[name.slice(2)] ?? '' }),
  }
}
