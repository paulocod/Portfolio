import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'
import { projects } from '../projects/projects'
import { STACK, STACK_LEVELS } from './stack'

const items = STACK.flatMap((group) => group.items)
const caseSlugs = projects.filter((item) => item.kind === 'case').map((item) => item.slug)

describe('dados da stack', () => {
  it('tem grupos por categoria, cada um com itens, sem chave repetida', () => {
    expect(STACK.length).toBeGreaterThanOrEqual(3)
    for (const group of STACK) expect(group.items.length).toBeGreaterThan(0)
    const keys = items.map((item) => item.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(new Set(STACK.map((group) => group.key)).size).toBe(STACK.length)
  })

  it('são três níveis, sem nota, e os três aparecem', () => {
    expect(STACK_LEVELS).toEqual(['daily', 'production', 'familiar'])
    expect(new Set(items.map((item) => item.level))).toEqual(new Set(STACK_LEVELS))
  })

  it('cada item liga pelo menos um estudo de caso que existe', () => {
    for (const item of items) {
      expect(item.projects.length, item.key).toBeGreaterThan(0)
      for (const slug of item.projects) expect(caseSlugs, `${item.key} → ${slug}`).toContain(slug)
    }
  })

  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)(
    'em %s, cada projeto ligado já traz o item entre as tags da página de projetos',
    (_locale, messages) => {
      const tags = messages.Projects.Items as Record<string, { tags: string[] }>
      const names = messages.About.Stack.Items as Record<string, string>
      for (const item of items)
        for (const slug of item.projects)
          expect(tags[slug].tags, `${item.key} → ${slug}`).toContain(names[item.key])
    },
  )

  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)('em %s, todo grupo, item e nível tem texto', (_locale, messages) => {
    const stack = messages.About.Stack
    expect(Object.keys(stack.Groups).sort()).toEqual(STACK.map((group) => group.key).sort())
    expect(Object.keys(stack.Items).sort()).toEqual(items.map((item) => item.key).sort())
    expect(Object.keys(stack.Levels).sort()).toEqual([...STACK_LEVELS].sort())
  })
})
