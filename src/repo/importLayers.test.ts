import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { edge, layers, outOfProduction } from '../../dependency-cruiser.config.mjs'

const BIN = resolve('node_modules/.bin/depcruise')
const CONFIG = resolve('dependency-cruiser.config.mjs')

type Violation = { from: string; to: string }

const cruise = (cwd: string, target: string): Violation[] => {
  const result = spawnSync(BIN, ['--config', CONFIG, '--output-type', 'json', target], {
    cwd,
    encoding: 'utf8',
  })
  return (JSON.parse(result.stdout) as { summary: { violations: Violation[] } }).summary.violations
}

const edges = (violations: Violation[]) =>
  violations.map(({ from, to }) => `${from} -> ${to}`).sort()

const FIXTURE: Readonly<Record<string, string>> = {
  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      module: 'esnext',
      moduleResolution: 'bundler',
      baseUrl: '.',
      paths: { '@/*': ['./src/*'] },
    },
  }),
  'src/home/Hero.ts': 'export const Hero = 1\n',
  'src/app/layout.ts': 'export const layout = 1\n',
  'src/perf/vitals.ts': 'export const vitals = 1\n',
  'src/utils/siteUrl.ts': 'export const siteUrl = 1\n',
  'src/ui/Button.ts': 'export const Button = 1\n',
  'src/ui/Tag.ts': 'export const Tag = 1\n',
  'src/content/projects.ts': 'export const projects = 1\n',
  'src/ui/relative.ts': "import { Hero } from '../home/Hero'\n\nexport const a = Hero\n",
  'src/ui/alias.ts': "import type { Hero } from '@/home/Hero'\n\nexport type A = typeof Hero\n",
  'src/ui/dynamic.ts': "export const load = () => import('../home/Hero')\n",
  'src/ui/edge.ts': "import { layout } from '@/app/layout'\n\nexport const b = layout\n",
  'src/ui/peer.ts': "import { siteUrl } from '../utils/siteUrl'\n\nexport const c = siteUrl\n",
  'src/home/perf.ts': "import { vitals } from '../perf/vitals'\n\nexport const d = vitals\n",
  'src/home/lower.ts': "import { Button } from '../ui/Button'\n\nexport const e = Button\n",
  'src/ui/own.ts': "import { Tag } from './Tag'\n\nexport const f = Tag\n",
  'src/content/data/nested.ts':
    "import { projects } from '../projects'\n\nexport const g = projects\n",
  'src/ui/onTest.test.ts': "import { Hero } from '../home/Hero'\n\nexport const h = Hero\n",
}

describe('camadas de import entre pastas de src', () => {
  let root = ''

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'camadas-'))
    for (const [path, content] of Object.entries(FIXTURE)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), content)
    }
  })

  afterAll(() => rmSync(root, { recursive: true, force: true }))

  it('import para camada igual ou maior, da borda ou de fora de produção é violação, por qualquer forma', () => {
    expect(edges(cruise(root, 'src'))).toEqual([
      'src/home/perf.ts -> src/perf/vitals.ts',
      'src/ui/alias.ts -> src/home/Hero.ts',
      'src/ui/dynamic.ts -> src/home/Hero.ts',
      'src/ui/edge.ts -> src/app/layout.ts',
      'src/ui/peer.ts -> src/utils/siteUrl.ts',
      'src/ui/relative.ts -> src/home/Hero.ts',
    ])
  })

  it('o código de src respeita a hierarquia', () => {
    expect(edges(cruise(process.cwd(), 'src'))).toEqual([])
  })

  it('toda pasta de src está na tabela, na borda ou fora de produção', () => {
    const known = new Set([...layers.flat(), ...edge, ...outOfProduction])
    const found = readdirSync('src')
      .map((name) => name.replace(/(\.test)?\.tsx?$/, ''))
      .filter((name) => !known.has(name))
    expect(found, 'pasta ou arquivo novo em src/: ponha na tabela de camadas').toEqual([])
  })
})
