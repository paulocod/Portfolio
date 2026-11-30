export type Range = readonly [number, number]

export type Tone = 'graphite' | 'orange' | 'offwhite'

export interface IsoBox {
  a: Range
  b: Range
  h: Range
}

export interface IsoBlock extends IsoBox {
  id: 'tower' | 'cassette' | 'base' | 'monitor' | 'keyboard'
  tone: Tone
}

export type Vec3 = [number, number, number]

const COS30 = Math.sqrt(3) / 2

export const SVG_ORIGIN: readonly [number, number] = [320, 454]

export const UNITS_PER_WORLD = 100

export const PLATFORM_CENTER: readonly [number, number] = [180, 150]

export const PLATFORM: IsoBox = { a: [0, 360], b: [0, 300], h: [-16, 0] }

export const GRID_STEP = 60

export const BLOCKS: readonly IsoBlock[] = [
  { id: 'tower', tone: 'graphite', a: [250, 310], b: [170, 230], h: [0, 110] },
  { id: 'cassette', tone: 'orange', a: [250, 314], b: [60, 124], h: [0, 64] },
  { id: 'base', tone: 'offwhite', a: [50, 220], b: [70, 210], h: [0, 36] },
  { id: 'monitor', tone: 'offwhite', a: [65, 195], b: [90, 200], h: [36, 166] },
  { id: 'keyboard', tone: 'graphite', a: [60, 200], b: [10, 55], h: [0, 10] },
]

export const SCREEN = { a: [78, 182] as Range, b: 90, h: [56.8, 150.4] as Range }

export const SCREEN_LINES: readonly { a: Range; h: Range }[] = [
  { a: [88.4, 161.2], h: [75, 80.2] },
  { a: [88.4, 143], h: [94.5, 99.7] },
  { a: [88.4, 161.2], h: [114, 119.2] },
]

export const projectToSvg = (a: number, b: number, h: number): [number, number] => [
  SVG_ORIGIN[0] + COS30 * (a - b),
  SVG_ORIGIN[1] - 0.5 * (a + b) - h,
]

export const toWorld = (a: number, b: number, h: number): Vec3 => [
  (PLATFORM_CENTER[1] - b) / UNITS_PER_WORLD,
  h / UNITS_PER_WORLD,
  (PLATFORM_CENTER[0] - a) / UNITS_PER_WORLD,
]

const mid = (range: Range) => (range[0] + range[1]) / 2

const span = (range: Range) => (range[1] - range[0]) / UNITS_PER_WORLD

export const boxToWorld = (box: IsoBox): { position: Vec3; size: Vec3 } => ({
  position: toWorld(mid(box.a), mid(box.b), mid(box.h)),
  size: [span(box.b), span(box.h), span(box.a)],
})

export const gridLines = (): [Vec3, Vec3][] => {
  const lines: [Vec3, Vec3][] = []
  for (let a = GRID_STEP; a < PLATFORM.a[1]; a += GRID_STEP) {
    lines.push([
      [a, PLATFORM.b[0], 0],
      [a, PLATFORM.b[1], 0],
    ])
  }
  for (let b = GRID_STEP; b < PLATFORM.b[1]; b += GRID_STEP) {
    lines.push([
      [PLATFORM.a[0], b, 0],
      [PLATFORM.a[1], b, 0],
    ])
  }
  return lines
}
