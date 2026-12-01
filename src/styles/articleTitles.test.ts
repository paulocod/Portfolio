import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const ARTICLE_TITLE = /\.(?:[\w-]*(?:article|post)[\w-]*|lab-featured)__title\b/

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
      expect.arrayContaining(['.lab-featured__title', '.lab-article__title']),
    )
  })

  it('ficam em caixa normal; maiúsculas só em rótulos e nomes de seção', () => {
    const offenders = titleRules
      .filter(({ body }) => /text-transform\s*:\s*(?:uppercase|capitalize)/.test(body))
      .map(({ path, selector }) => `${path} ${selector}`)
    expect(offenders).toEqual([])
  })
})
