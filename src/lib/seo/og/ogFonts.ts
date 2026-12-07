import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

type Weight = 400 | 700

export type OgFont = { name: string; weight: Weight; style: 'normal'; data: Buffer }

const FONT_DIR = join(process.cwd(), 'src', 'lib', 'fonts', 'og')

const load = async (file: string, name: string, weight: Weight): Promise<OgFont> => ({
  name,
  weight,
  style: 'normal',
  data: await readFile(join(FONT_DIR, file)),
})

export const OG_FONTS: Promise<OgFont[]> = Promise.all([
  load('SpaceGrotesk-Bold.ttf', 'Space Grotesk', 700),
  load('SpaceMono-Regular.ttf', 'Space Mono', 400),
  load('SpaceMono-Bold.ttf', 'Space Mono', 700),
  load('Inter-Regular.ttf', 'Inter', 400),
])
