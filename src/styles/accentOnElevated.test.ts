import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findSmallAccentOnElevated } from './accentOnElevated'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

describe('texto pequeno em --accent-text sobre --elevated', () => {
  it('acha a regra com fundo elevated e texto laranja sem fonte grande', () => {
    const css = `.a { background: var(--elevated); color: var(--accent-text); font-size: var(--fs-label); }
.b { background-color: var(--elevated); color: var(--accent-text); }`
    expect(findSmallAccentOnElevated(css)).toEqual(['.a', '.b'])
  })

  it('aceita texto grande e ignora regra sem os dois tokens', () => {
    const css = `.big { background: var(--elevated); color: var(--accent-text); font-size: var(--fs-h2); }
.px { background: var(--elevated); color: var(--accent-text); font-size: 1.875rem; }
.bold { background: var(--elevated); color: var(--accent-text); font-size: 19px; font-weight: 700; }
.bg { background: var(--elevated); color: var(--text); }
.fg { background: var(--surface); color: var(--accent-text); }`
    expect(findSmallAccentOnElevated(css)).toEqual([])
  })

  it('nenhum CSS de src usa o par em texto pequeno até a decisão do Paulo', () => {
    const found = files('src')
      .filter((path) => path.endsWith('.css'))
      .flatMap((path) =>
        findSmallAccentOnElevated(readFileSync(path, 'utf8')).map((rule) => `${path}: ${rule}`),
      )
    expect(found).toEqual([])
  })
})
