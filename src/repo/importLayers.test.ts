import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { describe, expect, it } from 'vitest'

const LAYERS: readonly (readonly string[])[] = [
  ['ui', 'utils', 'styles', 'messages', 'fonts'],
  ['content', 'theme'],
  ['motion', 'i18n'],
  ['reveal', 'scene', 'transition', 'layout'],
  ['seo'],
  ['projects', 'case'],
  ['about', 'contact', 'experience', 'journal', 'notfound'],
  ['home'],
]

const EDGE = ['app', 'proxy']
const OUT_OF_PRODUCTION = ['repo', 'perf']

const EXCEPTIONS = [
  { from: 'content', to: 'i18n', issue: '#236' },
  { from: 'content', to: 'projects', issue: '#236' },
  { from: 'seo', to: 'journal', issue: '#235' },
]

const layerOf = new Map(LAYERS.flatMap((folders, index) => folders.map((f) => [f, index] as const)))

const forbiddenFor = (folder: string) => {
  const own = layerOf.get(folder) as number
  const higher = [...layerOf].filter(([name, layer]) => layer >= own && name !== folder)
  return [...higher.map(([name]) => name), ...EDGE, ...OUT_OF_PRODUCTION].sort()
}

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const production = walk('src').filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file))

const topFolder = (path: string) => path.split('/')[1]?.replace(/\.tsx?$/, '') ?? ''

const IMPORT = /^(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]/gm

const importedFolders = (file: string, source: string) => {
  const folders = new Set<string>()
  for (const match of source.matchAll(IMPORT)) {
    const spec = match[1] ?? match[2] ?? ''
    if (spec.startsWith('@/')) folders.add(spec.slice(2).split('/')[0] as string)
    else if (spec.startsWith('.')) {
      const target = normalize(join(dirname(file), spec))
      if (target.startsWith('src/')) folders.add(topFolder(target))
    }
  }
  return folders
}

const brokenEdges = (file: string, source: string) => {
  const from = topFolder(file)
  const own = layerOf.get(from)
  if (own === undefined) return []
  return [...importedFolders(file, source)]
    .filter((to) => to !== from)
    .filter((to) => {
      const target = layerOf.get(to)
      return target === undefined ? OUT_OF_PRODUCTION.includes(to) : target >= own
    })
    .map((to) => `${from}->${to}`)
}

const violations = (files: string[]) => {
  const found = new Map<string, string[]>()
  for (const file of files) {
    for (const edge of brokenEdges(file, readFileSync(file, 'utf8'))) {
      found.set(edge, [...(found.get(edge) ?? []), file])
    }
  }
  return found
}

describe('camadas de import entre pastas de src', () => {
  it('só as exceções temporárias vão contra a hierarquia', () => {
    const expected = EXCEPTIONS.map(({ from, to }) => `${from}->${to}`).sort()
    expect([...violations(production).keys()].sort()).toEqual(expected)
  })

  it('import de ui para home, relativo ou por alias, é violação', () => {
    expect(brokenEdges('src/ui/Foo.tsx', "import Hero from '../home/Hero'\n")).toEqual(['ui->home'])
    expect(brokenEdges('src/ui/Foo.tsx', "import type { A } from '@/home/Hero'\n")).toEqual([
      'ui->home',
    ])
  })

  it('importar de camada menor, da própria pasta ou de um arquivo de mesmo nome não é', () => {
    expect(brokenEdges('src/home/Foo.tsx', "import Button from '../ui/Button'\n")).toEqual([])
    expect(brokenEdges('src/ui/Foo.tsx', "import Tag from './Tag'\n")).toEqual([])
    expect(brokenEdges('src/ui/Foo.tsx', "import x from '../layout/home'\n")).toEqual([
      'ui->layout',
    ])
  })

  it('peers da mesma camada e importar teste ou script de repo e perf são violação', () => {
    expect(brokenEdges('src/ui/Foo.tsx', "import u from '../utils/siteUrl'\n")).toEqual([
      'ui->utils',
    ])
    expect(brokenEdges('src/home/Foo.tsx', "import v from '../perf/vitals'\n")).toEqual([
      'home->perf',
    ])
  })
})

type Override = {
  includes: string[]
  linter?: {
    rules?: { style?: { noRestrictedImports?: { options?: { patterns?: { group: string[] }[] } } } }
  }
}

const overrides = (JSON.parse(readFileSync('biome.json', 'utf8')) as { overrides: Override[] })
  .overrides

const forbiddenIn = (override: Override) => {
  const group =
    override.linter?.rules?.style?.noRestrictedImports?.options?.patterns?.[0]?.group ?? []
  const braces = /\{([^}]+)\}/.exec(group[0] ?? '')?.[1] ?? ''
  return braces.split(',').filter(Boolean).sort()
}

describe('biome.json aplica a hierarquia', () => {
  const folders = [...layerOf.keys()]

  it.each(folders)('%s proíbe importar de camada igual ou maior', (folder) => {
    const override = overrides.find((item) => item.includes[0] === `src/${folder}/**`)
    expect(override, `override de src/${folder}/**`).toBeDefined()
    expect(forbiddenIn(override as Override)).toEqual(forbiddenFor(folder))
    expect((override as Override).includes).toContain('!**/*.test.ts')
    expect((override as Override).includes).toContain('!**/*.test.tsx')
  })

  it('app e proxy.ts, a borda, não têm restrição', () => {
    for (const edge of ['src/app/**', 'src/proxy.ts']) {
      expect(overrides.some((item) => item.includes[0] === edge)).toBe(false)
    }
  })

  it('cada exceção temporária é um override por arquivo que libera só a pasta da exceção', () => {
    for (const { from, to } of EXCEPTIONS) {
      const files = [...(violations(production).get(`${from}->${to}`) ?? [])]
      for (const file of files) {
        const override = overrides.find((item) => item.includes[0] === file)
        expect(override, `override de ${file}`).toBeDefined()
        const released = forbiddenFor(from).filter(
          (name) => !forbiddenIn(override as Override).includes(name),
        )
        expect(released).toContain(to)
      }
    }
  })
})
