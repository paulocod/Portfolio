import type { Tone } from './isoGeometry'

export type FaceTones = { top: string; left: string; right: string }

export type SceneColors = {
  tones: Record<Tone, FaceTones>
  platform: FaceTones
  platformStroke: string
  ink: string
  sun: string
  screen: string
  screenLineOn: string
  screenLineOff: string
}

type StyleReader = { getPropertyValue: (name: string) => string }

const TONES: Tone[] = ['graphite', 'orange', 'offwhite']

export const readSceneColors = (style: StyleReader): SceneColors => {
  const token = (name: string): string => {
    const value = style.getPropertyValue(`--${name}`).trim()
    if (!value) throw new Error(`token --${name} ausente`)
    return value
  }
  const faces = (material: string): FaceTones => ({
    top: token(`iso-${material}-top`),
    left: token(`iso-${material}-left`),
    right: token(`iso-${material}-right`),
  })
  return {
    tones: Object.fromEntries(TONES.map((tone) => [tone, faces(tone)])) as Record<Tone, FaceTones>,
    platform: faces('platform'),
    platformStroke: token('iso-platform-stroke'),
    ink: token('iso-ink'),
    sun: token('iso-sun'),
    screen: token('iso-screen'),
    screenLineOn: token('iso-screen-line-on'),
    screenLineOff: token('iso-screen-line-off'),
  }
}
