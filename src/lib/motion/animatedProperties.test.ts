import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const stylesheets = files('src')
  .filter((path) => path.endsWith('.css'))
  .map((path) => ({ path, css: readFileSync(path, 'utf8') }))

const FORBIDDEN = new Set([
  'all',
  'width',
  'height',
  'min-width',
  'min-height',
  'max-width',
  'max-height',
  'inline-size',
  'block-size',
  'top',
  'right',
  'bottom',
  'left',
  'inset',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-width',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'outline-width',
  'font',
  'font-size',
  'line-height',
  'letter-spacing',
  'gap',
  'row-gap',
  'column-gap',
  'flex',
  'flex-basis',
  'flex-grow',
  'flex-shrink',
  'grid-template-columns',
  'grid-template-rows',
  'box-shadow',
])

const LOGICAL = /^(border|inset|margin|padding)-(inline|block)(?!.*-(color|style)$)/

const isForbidden = (property: string): boolean => FORBIDDEN.has(property) || LOGICAL.test(property)

const EXCEPTIONS = [
  'src/components/layout/layout.css | .cursor | width',
  'src/components/layout/layout.css | .cursor | height',
  'src/components/layout/layout.css | .cursor | margin',
  'src/components/layout/layout.css | .scroll-top__button | box-shadow',
  'src/features/projects/projects.css | .project-card | box-shadow',
  'src/features/journal/journal.css | .post-card__link | box-shadow',
  'src/components/ui/search-field.css | .ui-search__box | box-shadow',
  'src/lib/theme/theme-fade.css | html[data-theme-fade="on"]:not([data-motion="reduced"]) | box-shadow',
  'src/features/experience/experience.css | @keyframes experience-pulse | box-shadow',
]

const VAR_EXCEPTIONS: string[] = []

const splitTop = (value: string): string[] => {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of value) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (char === ',' && depth === 0) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter(Boolean)
}

type Declaration = { where: string[]; property: string; value: string }

const declarations = (body: string): { property: string; value: string }[] =>
  body
    .split(';')
    .map((line) => /^\s*([a-z-]+)\s*:\s*([\s\S]+?)\s*$/.exec(line))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(([, property, value]) => ({ property, value: value.replace(/!important/g, '').trim() }))

const KEYFRAMES = /@(?:-webkit-)?keyframes\s+([\w-]+)\s*\{/g

const keyframeBlocks = (css: string): { name: string; start: number; end: number }[] => {
  const blocks: { name: string; start: number; end: number }[] = []
  for (const match of css.matchAll(KEYFRAMES)) {
    let depth = 0
    const open = (match.index ?? 0) + match[0].length - 1
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++
      if (css[i] === '}' && --depth === 0) {
        blocks.push({ name: match[1], start: match.index ?? 0, end: i + 1 })
        break
      }
    }
  }
  return blocks
}

const ruleDeclarations = (css: string): Declaration[] => {
  const frames = keyframeBlocks(css)
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
    (match) =>
      !frames.some(({ start, end }) => (match.index ?? 0) >= start && (match.index ?? 0) < end),
  )
  return [
    ...rules.flatMap(([, raw, body]) => {
      const where = raw.split(',').map((part) => part.replace(/\s+/g, ' ').trim())
      return declarations(body).map((declaration) => ({ where, ...declaration }))
    }),
    ...frames.flatMap(({ name, start, end }) =>
      [...css.slice(start, end).matchAll(/\{([^{}]*)\}/g)].flatMap(([, body]) =>
        declarations(body).map((declaration) => ({
          where: [`@keyframes ${name}`],
          ...declaration,
        })),
      ),
    ),
  ]
}

const TRANSITION = /^(-webkit-)?transition(-property)?$/
const ANIMATION = /^(-webkit-)?animation(-name)?$/

type Animated = { where: string[]; property: string }

const animatedIn = (css: string): Animated[] =>
  ruleDeclarations(css).flatMap(({ where, property, value }) => {
    if (where[0]?.startsWith('@keyframes')) return [{ where, property }]
    const match = TRANSITION.exec(property)
    if (!match) return []
    return splitTop(value).flatMap((item) => {
      const first = item.split(/\s+/)[0] ?? ''
      if (first === 'none') return []
      if (match[2]) return [{ where, property: first }]
      return /^[\d.]/.test(first) || /^(ease|linear|step|cubic)/.test(first)
        ? [{ where, property: 'all' }]
        : [{ where, property: first }]
    })
  })

const key = (path: string, where: string, property: string) => `${path} | ${where} | ${property}`

const excepted = (list: readonly string[], path: string, where: string[], property: string) =>
  where.some((selector) => list.includes(key(path, selector, property)))

const animated = (css: string): string[] => [
  ...new Set(animatedIn(css).map(({ property }) => property)),
]

describe('animações só em transform e opacity, sem propriedade de layout', () => {
  it('há folhas de estilo com transição e animação para varrer', () => {
    const all = stylesheets.flatMap(({ css }) => animated(css))
    expect(all).toContain('transform')
    expect(all).toContain('opacity')
  })

  it.each(stylesheets.map(({ path }) => path))('%s não anima layout fora das exceções', (path) => {
    const css = stylesheets.find((sheet) => sheet.path === path)?.css ?? ''
    const offenders = animatedIn(css)
      .filter(({ property }) => isForbidden(property))
      .filter(({ where, property }) => !excepted(EXCEPTIONS, path, where, property))
      .map(({ where, property }) => key(path, where.join(', '), property))
    expect(offenders).toEqual([])
  })

  it.each(stylesheets.map(({ path }) => path))(
    '%s não usa var() em transição ou animação, que esconderia a propriedade da varredura',
    (path) => {
      const css = stylesheets.find((sheet) => sheet.path === path)?.css ?? ''
      const offenders = ruleDeclarations(css)
        .filter(
          ({ property, value }) =>
            (TRANSITION.test(property) || ANIMATION.test(property)) && value.includes('var('),
        )
        .filter(({ where, property }) => !excepted(VAR_EXCEPTIONS, path, where, property))
        .map(({ where, property }) => key(path, where.join(', '), property))
      expect(offenders).toEqual([])
    },
  )

  it('cada exceção ainda existe, para a lista não guardar sobra', () => {
    const found = stylesheets.flatMap(({ path, css }) => [
      ...animatedIn(css).flatMap(({ where, property }) =>
        where.map((selector) => key(path, selector, property)),
      ),
      ...ruleDeclarations(css).flatMap(({ where, property }) =>
        where.map((selector) => key(path, selector, property)),
      ),
    ])
    expect([...EXCEPTIONS, ...VAR_EXCEPTIONS].filter((entry) => !found.includes(entry))).toEqual([])
  })

  it('a varredura pega declaração nova de layout mesmo em arquivo com exceção', () => {
    const css =
      '.site-header { transition: height 200ms ease-out; }\n.cursor { transition: width 200ms; }'
    const offenders = animatedIn(css)
      .filter(({ property }) => isForbidden(property))
      .filter(
        ({ where, property }) =>
          !excepted(EXCEPTIONS, 'src/components/layout/layout.css', where, property),
      )
      .map(({ property }) => property)
    expect(offenders).toEqual(['height'])
  })

  it('a varredura lê -webkit-transition, @-webkit-keyframes e propriedades lógicas', () => {
    const css =
      '.a { -webkit-transition: padding-inline-start 1s; }\n@-webkit-keyframes b { to { border-left: 0; } }\n.c { transition: border-left-color 1s; }'
    expect(
      animatedIn(css)
        .filter(({ property }) => isForbidden(property))
        .map(({ property }) => property),
    ).toEqual(['padding-inline-start', 'border-left'])
  })

  it('a lista de exceções fica curta', () => {
    expect(EXCEPTIONS.length + VAR_EXCEPTIONS.length).toBeLessThanOrEqual(10)
  })
})

describe('versão sem animação em toda folha que anima', () => {
  const REDUCE = /@media[^{]*prefers-reduced-motion:\s*reduce/
  const GATED = /@media[^{]*prefers-reduced-motion:\s*no-preference/

  it.each(
    stylesheets
      .filter(({ path }) => path !== 'src/lib/motion/motion-off.css')
      .filter(({ css }) => animated(css).length > 0)
      .map(({ path }) => path),
  )('%s tem a versão do reduzir movimento do sistema, que vale sem JavaScript', (path) => {
    const css = stylesheets.find((sheet) => sheet.path === path)?.css ?? ''
    expect(REDUCE.test(css) || GATED.test(css), path).toBe(true)
  })

  it('nenhuma folha usa um valor de pausa que o site não grava', () => {
    const offenders = stylesheets
      .filter(({ css }) => /data-motion="(?!reduced"|full")/.test(css))
      .map(({ path }) => path)
    expect(offenders).toEqual([])
  })

  it('a pausa do site vale para toda folha pela regra global, que zera transição e animação', () => {
    const off = readFileSync('src/lib/motion/motion-off.css', 'utf8')
    expect(off).toContain('html[data-motion="reduced"] *')
    expect(off).toContain('html[data-motion="reduced"] *::before')
    expect(off).toContain('html[data-motion="reduced"] *::after')
    expect(off).toContain('transition-duration: 0.01ms !important')
    expect(off).toContain('animation-duration: 0.01ms !important')
  })
})
