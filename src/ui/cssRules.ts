import { readFileSync } from 'node:fs'

type Rule = { index: number; media: string | null; selectors: string[]; body: string }

const normalize = (selector: string): string => selector.replace(/\s+/g, ' ').trim()

const splitSelectors = (list: string): string[] => {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of list) {
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    if (char === ',' && depth === 0) {
      parts.push(normalize(current))
      current = ''
    } else current += char
  }
  return [...parts, normalize(current)]
}

export const rulesOf = (css: string): Rule[] => {
  const rules: Rule[] = []
  let media: string | null = null
  for (const match of css.matchAll(/(@media[^{]+)\{|([^{}]+)\{([^{}]*)\}|\}/g)) {
    if (match[1]) media = normalize(match[1])
    else if (match[2] !== undefined)
      rules.push({
        index: rules.length,
        media,
        selectors: splitSelectors(match[2]),
        body: match[3],
      })
    else media = null
  }
  return rules
}

const matching = (css: string, selector: string, media: string | null): Rule[] =>
  rulesOf(css).filter(
    (rule) => rule.media === media && rule.selectors.includes(normalize(selector)),
  )

export const orderIn =
  (css: string) =>
  (selector: string, media: string | null = null): number =>
    matching(css, selector, media)[0]?.index ?? -1

export const cssOrder = (path: string) => orderIn(readFileSync(path, 'utf8'))

export const cssBody =
  (path: string) =>
  (selector: string, media: string | null = null): string =>
    matching(readFileSync(path, 'utf8'), selector, media)
      .map((rule) => rule.body)
      .join('\n')
