import { describe, expect, it } from 'vitest'
import { getStackByCategory, STACK_LEVELS } from '@/lib/content/stack'
import { en, pt } from '@/messages'

describe('mensagens do Sobre', () => {
  it('há rótulo para cada categoria e cada nível do modelo de conteúdo, nos dois idiomas', () => {
    for (const messages of [pt, en]) {
      expect(Object.keys(messages.About.Stack.Categories)).toEqual(
        getStackByCategory().map((group) => group.category),
      )
      expect(Object.keys(messages.About.Stack.Levels)).toEqual([...STACK_LEVELS])
    }
  })
})
