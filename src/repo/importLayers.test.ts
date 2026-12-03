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
const SUBFOLDERS: Readonly<Record<string, readonly string[]>> = { content: ['data'] }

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

const IMPORT =
  /^(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]|\b(?:import|require)\(\s*['"]([^'"]+)['"]\s*\)/gm

const importedFolders = (file: string, source: string) => {
  const folders = new Set<string>()
  for (const match of source.matchAll(IMPORT)) {
    const spec = match[1] ?? match[2] ?? match[3] ?? ''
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
      return target === undefined ? [...EDGE, ...OUT_OF_PRODUCTION].includes(to) : target >= own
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

const exceptionsOf = (file: string) =>
  EXCEPTIONS.filter(({ from, to }) =>
    violations(production).get(`${from}->${to}`)?.includes(file),
  ).map(({ to }) => to)

describe('camadas de import entre pastas de src', () => {
  it('só as exceções temporárias vão contra a hierarquia', () => {
    const expected = EXCEPTIONS.map(({ from, to }) => `${from}->${to}`).sort()
    expect([...violations(production).keys()].sort()).toEqual(expected)
  })

  it('toda pasta de src está na tabela, na borda ou fora de produção', () => {
    const known = new Set([...layerOf.keys(), ...EDGE, ...OUT_OF_PRODUCTION])
    const found = readdirSync('src')
      .map((name) => name.replace(/(\.test)?\.tsx?$/, ''))
      .filter((name) => !known.has(name))
    expect(found, 'pasta ou arquivo novo em src/: ponha na tabela de camadas').toEqual([])
  })

  it('só as subpastas conhecidas têm código fora do primeiro nível', () => {
    const nested = new Set(
      production
        .filter((file) => file.split('/').length > 3 && layerOf.has(topFolder(file)))
        .map((file) => file.split('/').slice(1, 3).join('/')),
    )
    const known = Object.entries(SUBFOLDERS).flatMap(([folder, subs]) =>
      subs.map((sub) => `${folder}/${sub}`),
    )
    expect(
      [...nested].sort(),
      'subpasta nova: o biome.json precisa de um override por profundidade',
    ).toEqual(known.sort())
  })

  it('import de ui para home, relativo, por alias ou dinâmico, é violação', () => {
    expect(brokenEdges('src/ui/Foo.tsx', "import Hero from '../home/Hero'\n")).toEqual(['ui->home'])
    expect(brokenEdges('src/ui/Foo.tsx', "import type { A } from '@/home/Hero'\n")).toEqual([
      'ui->home',
    ])
    expect(brokenEdges('src/ui/Foo.tsx', "const x = () => import('../home/Hero')\n")).toEqual([
      'ui->home',
    ])
  })

  it('a borda e o que não é de produção também não podem ser importados', () => {
    expect(brokenEdges('src/ui/Foo.tsx', "import x from '@/app/layout'\n")).toEqual(['ui->app'])
    expect(brokenEdges('src/home/Foo.tsx', "import v from '../perf/vitals'\n")).toEqual([
      'home->perf',
    ])
  })

  it('camada menor, a própria pasta e arquivo de mesmo nome de pasta não são violação', () => {
    expect(brokenEdges('src/home/Foo.tsx', "import Button from '../ui/Button'\n")).toEqual([])
    expect(brokenEdges('src/ui/Foo.tsx', "import Tag from './Tag'\n")).toEqual([])
    expect(brokenEdges('src/content/data/a.ts', "import t from '../projects'\n")).toEqual([])
  })

  it('peer da mesma camada é violação', () => {
    expect(brokenEdges('src/ui/Foo.tsx', "import u from '../utils/siteUrl'\n")).toEqual([
      'ui->utils',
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

const groupOf = (override: Override) =>
  override.linter?.rules?.style?.noRestrictedImports?.options?.patterns?.[0]?.group

const expectedGroup = (names: string[], depth: number) => {
  const list = `{${names.join(',')}}`
  const prefix = '../'.repeat(depth)
  return [`${prefix}${list}`, `${prefix}${list}/**`, `@/${list}`, `@/${list}/**`]
}

const NO_TESTS = ['!**/*.test.ts', '!**/*.test.tsx']

const find = (first: string) => overrides.find((item) => item.includes[0] === first)

describe('biome.json aplica a hierarquia', () => {
  const folders = [...layerOf.keys()]

  it.each(folders)('%s proíbe, nas quatro formas de import, camada igual ou maior', (folder) => {
    const override = find(`src/${folder}/*.ts`)
    expect(override, `override de src/${folder}/*.ts`).toBeDefined()
    expect(override?.includes).toEqual([`src/${folder}/*.ts`, `src/${folder}/*.tsx`, ...NO_TESTS])
    expect(groupOf(override as Override)).toEqual(expectedGroup(forbiddenFor(folder), 1))
  })

  it.each(Object.entries(SUBFOLDERS).flatMap(([f, subs]) => subs.map((s) => [f, s] as const)))(
    '%s/%s ancora o import relativo na profundidade 2',
    (folder, sub) => {
      const override = find(`src/${folder}/${sub}/*.ts`)
      expect(override, `override de src/${folder}/${sub}/*.ts`).toBeDefined()
      expect(groupOf(override as Override)).toEqual(expectedGroup(forbiddenFor(folder), 2))
    },
  )

  it('app e proxy.ts, a borda, não têm restrição', () => {
    for (const edge of ['src/app/*.ts', 'src/app/**', 'src/proxy.ts']) {
      expect(overrides.some((item) => item.includes[0] === edge)).toBe(false)
    }
  })

  it('há um override por arquivo só para quem usa uma exceção, liberando só essa pasta', () => {
    const fileOverrides = overrides
      .map((item) => item.includes[0] as string)
      .filter((path) => /\.tsx?$/.test(path) && !path.includes('*'))
    const using = [...new Set([...violations(production).values()].flat())].sort()
    expect(fileOverrides.sort()).toEqual(using)
    for (const file of using) {
      const from = topFolder(file)
      const depth = file.split('/').length - 2
      const names = forbiddenFor(from).filter((name) => !exceptionsOf(file).includes(name))
      expect(groupOf(find(file) as Override), file).toEqual(expectedGroup(names, depth))
    }
  })
})
