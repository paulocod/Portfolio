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
  'inset-inline',
  'inset-block',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'margin-inline',
  'margin-block',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'padding-inline',
  'padding-block',
  'border',
  'border-width',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'font-size',
  'line-height',
  'letter-spacing',
  'gap',
  'row-gap',
  'column-gap',
  'flex',
  'flex-basis',
  'grid-template-columns',
  'grid-template-rows',
  'box-shadow',
])

const EXCEPTIONS: Record<string, readonly string[]> = {
  'src/layout/layout.css': ['width', 'height', 'margin', 'box-shadow'],
  'src/projects/projects.css': ['box-shadow'],
  'src/journal/journal.css': ['box-shadow'],
  'src/ui/search-field.css': ['box-shadow'],
  'src/theme/theme-fade.css': ['box-shadow'],
  'src/experience/experience.css': ['box-shadow'],
}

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

const transitioned = (css: string): string[] =>
  [...css.matchAll(/(?:^|[;{\s])transition(-property)?\s*:\s*([^;{}]+)/g)].flatMap(
    ([, onlyProperty, value]) =>
      splitTop(value.replace(/!important/g, '')).flatMap((item) => {
        const first = item.split(/\s+/)[0] ?? ''
        if (first === 'none') return []
        if (onlyProperty) return [first]
        return /^[\d.]/.test(first) || /^(ease|linear|step|cubic)/.test(first) ? ['all'] : [first]
      }),
  )

const keyframeBodies = (css: string): string[] => {
  const bodies: string[] = []
  for (const match of css.matchAll(/@keyframes\s+[\w-]+\s*\{/g)) {
    let depth = 0
    const start = (match.index ?? 0) + match[0].length - 1
    for (let i = start; i < css.length; i++) {
      if (css[i] === '{') depth++
      if (css[i] === '}' && --depth === 0) {
        bodies.push(css.slice(start + 1, i))
        break
      }
    }
  }
  return bodies
}

const keyframed = (css: string): string[] =>
  keyframeBodies(css).flatMap((body) =>
    [...body.matchAll(/([a-z-]+)\s*:/g)].map(([, property]) => property),
  )

const animated = (css: string): string[] => [...new Set([...transitioned(css), ...keyframed(css)])]

describe('animações só em transform e opacity, sem propriedade de layout', () => {
  it('há folhas de estilo com transição e animação para varrer', () => {
    const all = stylesheets.flatMap(({ css }) => animated(css))
    expect(all).toContain('transform')
    expect(all).toContain('opacity')
  })

  it.each(stylesheets.map(({ path }) => path))('%s não anima layout fora das exceções', (path) => {
    const css = stylesheets.find((sheet) => sheet.path === path)?.css ?? ''
    const allowed = EXCEPTIONS[path] ?? []
    const offenders = animated(css).filter(
      (property) => FORBIDDEN.has(property) && !allowed.includes(property),
    )
    expect(offenders, path).toEqual([])
  })

  it('cada exceção ainda existe, para a lista não guardar sobra', () => {
    for (const [path, allowed] of Object.entries(EXCEPTIONS)) {
      const css = stylesheets.find((sheet) => sheet.path === path)?.css ?? ''
      expect(
        allowed.filter((property) => !animated(css).includes(property)),
        path,
      ).toEqual([])
    }
  })

  it('a lista de exceções fica curta', () => {
    expect(Object.values(EXCEPTIONS).flat().length).toBeLessThanOrEqual(10)
  })
})

describe('versão sem animação em toda folha que anima', () => {
  const REDUCE = /@media[^{]*prefers-reduced-motion:\s*reduce/
  const GATED = /@media[^{]*prefers-reduced-motion:\s*no-preference/

  it.each(
    stylesheets
      .filter(({ path }) => path !== 'src/motion/motion-off.css')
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
    const off = readFileSync('src/motion/motion-off.css', 'utf8')
    expect(off).toContain('html[data-motion="reduced"] *')
    expect(off).toContain('html[data-motion="reduced"] *::before')
    expect(off).toContain('html[data-motion="reduced"] *::after')
    expect(off).toContain('transition-duration: 0.01ms !important')
    expect(off).toContain('animation-duration: 0.01ms !important')
  })
})
