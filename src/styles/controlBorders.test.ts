import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const bodyOf = (path: string, selector: string): string => {
  const css = readFileSync(path, 'utf8')
  const start = css.indexOf(`\n${selector} {`)
  expect(start, `${selector} em ${path}`).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('}', start))
}

describe('links contornados só pela borda usam a borda de controle', () => {
  it.each([
    ['src/projects/projects.css', '.project-card--open', 'dashed'],
    ['src/case/case.css', '.case-nav__link', 'solid'],
  ])('%s %s', (path, selector, style) => {
    expect(bodyOf(path, selector)).toContain(`border: var(--bw) ${style} var(--border);`)
  })
})
