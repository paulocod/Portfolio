import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = 'src'
const LEGACY = [
  'src/about/about.css',
  'src/case/case.css',
  'src/contact/contact.css',
  'src/experience/experience.css',
  'src/home/hero.css',
  'src/home/home-sections.css',
  'src/lab/lab.css',
  'src/layout/layout.css',
  'src/layout/mobile-menu.css',
  'src/notfound/notfound.css',
  'src/projects/projects.css',
]

const SOURCE = /\.(tsx|css)$/
const TEST = /\.test\.(ts|tsx)$/

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files(ROOT)
  .map((path) => relative('.', path).split(sep).join('/'))
  .filter((path) => SOURCE.test(path) && !TEST.test(path))

const LOOSE = '(?<![\\d.])(?:6|10|12|14|18|20|22)px\\b'

const PATTERNS: [string, RegExp][] = [
  [
    'CSS',
    new RegExp(
      `(?<![\\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?\\s*:[^;{}]*${LOOSE}`,
    ),
  ],
  [
    'estilo inline',
    new RegExp(`\\b(?:padding|margin|gap|rowGap|columnGap)\\w*\\s*:\\s*['"\`][^'"\`]*${LOOSE}`),
  ],
  [
    'Tailwind',
    new RegExp(
      `(?<![\\w-])(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)-\\[-?${LOOSE}\\]`,
    ),
  ],
]

const loose = (path: string): boolean => {
  const content = readFileSync(path, 'utf8')
  return PATTERNS.some(([, pattern]) => pattern.test(content))
}

describe('espaçamento vem da escala --space-*', () => {
  it.each(PATTERNS)(
    'nenhum arquivo fora da lista de legados usa 6, 10, 12, 14, 18, 20 ou 22 px em padding, margin ou gap (%s)',
    (_label, pattern) => {
      const offenders = sources
        .filter((path) => !LEGACY.includes(path))
        .filter((path) => pattern.test(readFileSync(path, 'utf8')))
      expect(offenders).toEqual([])
    },
  )

  it('todo legado listado ainda existe', () => {
    for (const path of LEGACY) expect(existsSync(path), path).toBe(true)
  })

  it('todo legado listado ainda tem espaçamento solto, senão sai da lista', () => {
    for (const path of LEGACY) expect(loose(path), `${path} está limpo; remova da lista`).toBe(true)
  })
})
