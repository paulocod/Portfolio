import { readSceneColors, type SceneColors } from '@/lib/scene/sceneColors'
import { readDarkTokens } from '@/lib/theme/darkTokens'

export type OgColors = {
  bg: string
  text: string
  text2: string
  line: string
  accent: string
  scene: SceneColors
  space: (step: number) => number
}

export const readOgColors = (): OgColors => {
  const { tokens, token } = readDarkTokens()
  return {
    bg: token('bg'),
    text: token('text'),
    text2: token('text-2'),
    line: token('divider'),
    accent: token('accent'),
    space: (step: number) => Number.parseInt(token(`spacing-${step}`), 10),
    scene: readSceneColors({ getPropertyValue: (name) => tokens[name.slice(2)] ?? '' }),
  }
}
