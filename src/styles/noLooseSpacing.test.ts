import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = 'src'
const TOKENS = 'src/styles/tokens.css'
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

const SOURCE = /\.(ts|tsx|css)$/
const TEST = /\.test\.(ts|tsx)$/

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files(ROOT)
  .map((path) => relative('.', path).split(sep).join('/'))
  .filter((path) => SOURCE.test(path) && !TEST.test(path) && path !== TOKENS)

const LOOSE =
  '(?<![\\d.])(?:(?:6|10|12|14|18|20|22)px|(?:0?\\.(?:375|625|75|875)|1\\.(?:125|25|375))rem)\\b'

const UTILITY =
  '(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)'
const SCALE_STEP = '(?:1\\.5|2\\.5|3|3\\.5|4\\.5|5|5\\.5)'

const PATTERNS: [string, RegExp][] = [
  [
    'CSS',
    new RegExp(
      `(?<![\\w-])(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?\\s*:[^;{}]*${LOOSE}`,
    ),
  ],
  [
    'estilo inline',
    new RegExp(
      `\\b(?:padding|margin|gap|rowGap|columnGap)\\w*\\s*:\\s*(?:['"\`][^'"\`]*${LOOSE}|-?(?:6|10|12|14|18|20|22)(?![\\w.]))`,
    ),
  ],
  ['Tailwind', new RegExp(`(?<![\\w-])-?${UTILITY}-\\[[^\\]\\s'"\`]*?${LOOSE}[^\\]\\s'"\`]*\\]`)],
  [
    'custom property de espaço',
    new RegExp(
      `--(?:[a-z0-9]+-)*(?:space|spacing|gap|gutter|padding|pad|margin|inset)(?:-[a-z0-9-]*)?['"]?\\s*:\\s*['"]?[^;{},'"]*${LOOSE}`,
    ),
  ],
  ['Tailwind da escala', new RegExp(`(?<![\\w-])-?${UTILITY}-${SCALE_STEP}(?![\\w.])`)],
]

const loose = (path: string): boolean => {
  const content = readFileSync(path, 'utf8')
  return PATTERNS.some(([, pattern]) => pattern.test(content))
}

const caught = (sample: string): string[] =>
  PATTERNS.filter(([, pattern]) => pattern.test(sample)).map(([label]) => label)

describe('o que conta como espaçamento solto', () => {
  it.each([
    ['CSS', 'padding: 0 10px;'],
    ['CSS', 'margin-top: 0.75rem;'],
    ['CSS', 'gap: .375rem 1.375rem;'],
    ['CSS', 'padding-inline: 1.25rem;'],
    ['estilo inline', "style={{ padding: '0.625rem' }}"],
    ['Tailwind', 'className="p-[0.875rem]"'],
    ['Tailwind', 'className="p-[calc(100%-10px)]"'],
    ['Tailwind', 'className="px-[16px_12px]"'],
    ['Tailwind', 'className="-mt-[10px]"'],
    ['Tailwind', 'className="md:gap-[var(--x)_1.25rem]"'],
    ['estilo inline', "style={{ paddingTop: '10px' }}"],
    ['estilo inline', 'style={{ padding: 12 }}'],
    ['estilo inline', '{ gap: 10, rowGap: 22 }'],
    ['estilo inline', '{ marginTop: -6 }'],
    ['Tailwind', 'className="p-[10px]"'],
    ['custom property de espaço', '.card { --card-gap: 12px; }'],
    ['custom property de espaço', '.hero { --hero-padding: 0 1.25rem; }'],
    ['custom property de espaço', "style={{ '--row-gutter': '20px' }}"],
    ['Tailwind da escala', 'className="p-3"'],
    ['Tailwind da escala', 'className="px-1.5 py-2.5"'],
    ['Tailwind da escala', 'className="md:-mt-3.5"'],
    ['Tailwind da escala', 'className="gap-x-5"'],
    ['Tailwind da escala', 'className="space-y-5.5"'],
    ['Tailwind da escala', 'className="mb-4.5"'],
  ])('%s pega %s', (label, sample) => {
    expect(caught(sample)).toContain(label)
  })

  it.each([
    'className="p-4"',
    'className="gap-2"',
    'className="mt-8 -mx-6"',
    'className="p-0.5 top-3 step-3"',
    'className="p-30 gap-50"',
    'style={{ padding: 16, gap: 8 }}',
    'padding: 1rem 0.5rem; margin: 10.75rem; gap: 2.25rem;',
    'className="p-[16px] gap-[calc(100%-24px)] top-[10px] w-[10px]"',
    '.card { --card-gap: 16px; --title-size: 12px; --shadow-x: 10px; }',
    '{ marginTop: 120, gap: 12.5 }',
  ])('%s passa', (sample) => {
    expect(caught(sample)).toEqual([])
  })
})

describe('espaçamento vem da escala --space-*', () => {
  it('confere .ts, .tsx e .css, sem os testes', () => {
    for (const extension of ['.ts', '.tsx', '.css'])
      expect(
        sources.some((path) => path.endsWith(extension)),
        extension,
      ).toBe(true)
    expect(sources.filter((path) => TEST.test(path))).toEqual([])
  })

  it.each(PATTERNS)(
    'nenhum arquivo fora da lista de legados usa 6, 10, 12, 14, 18, 20 ou 22 px, ou o mesmo em rem, em padding, margin ou gap (%s)',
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
