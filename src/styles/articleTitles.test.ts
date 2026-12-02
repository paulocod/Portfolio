import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const ARTICLE_TITLE = /\.(?:[\w-]*(?:article|post)[\w-]*)__title\b/

const rules = files('src')
  .filter((path) => path.endsWith('.css'))
  .flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((match) => ({
      path,
      selector: match[1].replace(/\s+/g, ' ').trim(),
      body: match[2],
    })),
  )

const titleRules = rules.filter(({ selector }) => ARTICLE_TITLE.test(selector))

describe('títulos de artigo e de post', () => {
  it('existem regras de título de artigo para conferir', () => {
    expect(titleRules.map(({ selector }) => selector)).toEqual(
      expect.arrayContaining(['.post-feature__title', '.post-card__title', '.post-row__title']),
    )
  })

  it('ficam em caixa normal; maiúsculas só em rótulos e nomes de seção', () => {
    const offenders = titleRules
      .filter(({ body }) => /text-transform\s*:\s*(?:uppercase|capitalize)/.test(body))
      .map(({ path, selector }) => `${path} ${selector}`)
    expect(offenders).toEqual([])
  })

  const ANCESTORS: [string, string[]][] = [
    ['.post-feature__title', ['.post-feature__link', '.post-feature__body']],
    ['.post-card__title', ['.post-card__link', '.post-card__body']],
    ['.post-row__title', ['.post-row__link', '.post-row__body']],
  ]

  const targets = (selector: string, element: string): boolean =>
    selector
      .split(',')
      .map((part) => part.trim())
      .some((part) => part === element || part.startsWith(`${element}:`))

  it.each(ANCESTORS)(
    '%s não herda maiúsculas dos ancestrais, ou anula com text-transform: none',
    (title, ancestors) => {
      for (const ancestor of ancestors)
        expect(
          rules.some(({ selector }) => targets(selector, ancestor)),
          `${ancestor} sem regra`,
        ).toBe(true)
      const resets = rules.some(
        ({ selector, body }) => targets(selector, title) && /text-transform\s*:\s*none/.test(body),
      )
      if (resets) return
      const inherited = rules
        .filter(({ selector }) => ancestors.some((ancestor) => targets(selector, ancestor)))
        .filter(({ body }) => /text-transform\s*:\s*(?:uppercase|capitalize)/.test(body))
        .map(({ path, selector }) => `${path} ${selector}`)
      expect(inherited).toEqual([])
    },
  )
})
