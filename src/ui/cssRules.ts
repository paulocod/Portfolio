import { readFileSync } from 'node:fs'

type Rule = { media: string | null; selectors: string[]; body: string }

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
      rules.push({ media, selectors: splitSelectors(match[2]), body: match[3] })
    else media = null
  }
  return rules
}

export const cssBody =
  (path: string) =>
  (selector: string, media: string | null = null): string =>
    rulesOf(readFileSync(path, 'utf8'))
      .filter((rule) => rule.media === media && rule.selectors.includes(normalize(selector)))
      .map((rule) => rule.body)
      .join('\n')
