import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  getStackByCategory,
  getStackByLevel,
  getStackItem,
  isStackId,
  resolveStack,
  STACK,
  STACK_CATEGORIES,
  STACK_LEVELS,
  type StackItem,
} from './stack'

describe('stack', () => {
  it('tem as 4 categorias e os 3 níveis do desenho', () => {
    expect(STACK_CATEGORIES).toEqual(['languages', 'data', 'cloud', 'frameworks'])
    expect(STACK_LEVELS).toEqual(['daily', 'production', 'learning'])
  })

  it('tem 24 itens, 6 por categoria, sem id nem nome repetido', () => {
    expect(STACK).toHaveLength(24)
    for (const category of STACK_CATEGORIES)
      expect(
        STACK.filter((item) => item.category === category),
        category,
      ).toHaveLength(6)
    expect(new Set(STACK.map((item) => item.id)).size).toBe(24)
    expect(new Set(STACK.map((item) => item.name)).size).toBe(24)
  })

  it('cada item tem um nível válido e os três níveis aparecem', () => {
    for (const item of STACK) expect(STACK_LEVELS, item.id).toContain(item.level)
    expect(new Set(STACK.map((item) => item.level))).toEqual(new Set(STACK_LEVELS))
  })

  it('segue a ordem e os níveis do SobreFinal', () => {
    expect(getStackByCategory()).toEqual([
      {
        category: 'languages',
        items: ['TypeScript', 'Python', 'Go', 'SQL', 'Rust', 'Bash'].map((name) =>
          expect.objectContaining({ name }),
        ),
      },
      {
        category: 'data',
        items: ['PostgreSQL', 'Redis', 'DynamoDB', 'Kafka', 'SQS', 'ClickHouse'].map((name) =>
          expect.objectContaining({ name }),
        ),
      },
      {
        category: 'cloud',
        items: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'CloudWatch'].map(
          (name) => expect.objectContaining({ name }),
        ),
      },
      {
        category: 'frameworks',
        items: ['Node.js', 'NestJS', 'Fastify', 'React', 'Next.js', 'Playwright'].map((name) =>
          expect.objectContaining({ name }),
        ),
      },
    ])
    expect(getStackByLevel('daily').map((item) => item.name)).toEqual([
      'TypeScript',
      'SQL',
      'PostgreSQL',
      'Docker',
      'GitHub Actions',
      'Node.js',
      'NestJS',
    ])
    expect(getStackByLevel('learning').map((item) => item.name)).toEqual([
      'Rust',
      'ClickHouse',
      'Kubernetes',
    ])
  })

  it('acha um item pelo id e recusa id que não existe', () => {
    expect(getStackItem('postgresql')).toMatchObject({ name: 'PostgreSQL', category: 'data' })
    expect(isStackId('postgresql')).toBe(true)
    expect(isStackId('cobol')).toBe(false)
  })

  it('resolve ids de stack em itens, na ordem dada', () => {
    expect(resolveStack(['kafka', 'aws']).map((item) => item.name)).toEqual(['Kafka', 'AWS'])
    expect(resolveStack([])).toEqual([])
  })

  it('id de stack desconhecido lança erro em vez de sumir', () => {
    const unknown = ['kafka', 'cobol'] as unknown as Parameters<typeof resolveStack>[0]
    expect(() => resolveStack(unknown)).toThrow(/cobol/)
  })

  it('com StackId tipado, getStackItem devolve o item sem undefined', () => {
    expectTypeOf(getStackItem('kafka')).toEqualTypeOf<StackItem>()
    expectTypeOf(getStackItem('kafka' as string)).toEqualTypeOf<StackItem | undefined>()
  })
})
