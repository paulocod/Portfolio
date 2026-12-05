import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Page } from 'playwright/test'

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

export type AxeViolation = {
  id: string
  help: string
  nodes: { target: unknown[] }[]
}

const require = createRequire(import.meta.url)

const source = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

export const violationsOf = async (page: Page): Promise<AxeViolation[]> => {
  await page.evaluate(source)
  return page.evaluate(async (tags) => {
    const axe = (
      window as unknown as {
        axe: {
          run: (context: Document, options: object) => Promise<{ violations: AxeViolation[] }>
        }
      }
    ).axe
    const result = await axe.run(document, { runOnly: { type: 'tag', values: tags } })
    return result.violations
  }, AXE_TAGS)
}
