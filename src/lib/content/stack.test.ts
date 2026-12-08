import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  getStackByCategory,
  getStackItem,
  resolveStack,
  STACK,
  STACK_CATEGORIES,
  STACK_LEVELS,
  type StackItem,
} from './stack'

const NAMES = {
  languages: ['TypeScript', 'JavaScript', 'SQL', 'Python', 'Go', 'C# / .NET', 'Bash', 'Rust'],
  data: [
    'PostgreSQL',
    'Redis',
    'SQS',
    'SNS',
    'MySQL',
    'MongoDB',
    'DynamoDB',
    'RabbitMQ',
    'OpenSearch',
    'Typesense',
    'ClickHouse',
  ],
  cloud: [
    'AWS',
    'Terraform',
    'Docker',
    'Git',
    'Linux',
    'Vercel',
    'Terragrunt',
    'Kubernetes',
    'GitHub Actions',
  ],
  observability: ['OpenTelemetry', 'CloudWatch', 'Grafana', 'Prometheus', 'New Relic', 'Sentry'],
  frameworks: [
    'Node.js',
    'React',
    'Next.js',
    'React Native',
    'Fastify',
    'Tailwind CSS',
    'Storybook',
    'Testing Library',
    'Vitest',
    'Vue.js',
    'Angular',
    'Ionic',
    'Flutter',
    'GraphQL',
    'Jest',
    'Playwright',
  ],
}

describe('stack', () => {
  it('tem as 5 categorias e os 3 níveis do desenho', () => {
    expect(STACK_CATEGORIES).toEqual(['languages', 'data', 'cloud', 'observability', 'frameworks'])
    expect(STACK_LEVELS).toEqual(['daily', 'production', 'learning'])
  })

  it('não repete id nem nome, e todo item está numa categoria que existe', () => {
    const total = Object.values(NAMES).flat().length
    expect(STACK).toHaveLength(total)
    expect(new Set(STACK.map((item) => item.id)).size).toBe(total)
    expect(new Set(STACK.map((item) => item.name)).size).toBe(total)
    for (const item of STACK) expect(STACK_CATEGORIES, item.id).toContain(item.category)
  })

  it('cada item tem um nível válido e os três níveis aparecem', () => {
    for (const item of STACK) expect(STACK_LEVELS, item.id).toContain(item.level)
    expect(new Set(STACK.map((item) => item.level))).toEqual(new Set(STACK_LEVELS))
  })

  it('segue a ordem das categorias e dos itens, do uso diário ao que está em estudo', () => {
    expect(getStackByCategory()).toEqual(
      STACK_CATEGORIES.map((category) => ({
        category,
        items: NAMES[category].map((name) => expect.objectContaining({ name })),
      })),
    )
    for (const { category, items } of getStackByCategory()) {
      const order = items.map((item) => STACK_LEVELS.indexOf(item.level))
      expect(order, category).toEqual([...order].sort((a, b) => a - b))
    }
  })

  it('guarda os níveis que o Paulo confirmou', () => {
    for (const id of [
      'opentelemetry',
      'cloudwatch',
      'redis',
      'sqs',
      'sns',
      'nextjs',
      'react-native',
      'fastify',
      'vitest',
    ])
      expect(getStackItem(id)?.level, id).toBe('daily')
    for (const id of ['grafana', 'prometheus', 'clickhouse'])
      expect(getStackItem(id)?.level, id).toBe('production')
    expect(getStackItem('rust')?.level).toBe('learning')
  })

  it('tem um Angular só', () => {
    expect(getStackItem('angular')).toMatchObject({ name: 'Angular' })
    expect(getStackItem('angularjs')).toBeUndefined()
  })

  it('não tem Kafka nem NestJS, que o Paulo não usou', () => {
    expect(getStackItem('kafka')).toBeUndefined()
    expect(getStackItem('nestjs')).toBeUndefined()
  })

  it('acha um item pelo id e recusa id que não existe', () => {
    expect(getStackItem('postgresql')).toMatchObject({ name: 'PostgreSQL', category: 'data' })
    expect(getStackItem('cobol')).toBeUndefined()
  })

  it('resolve ids de stack em itens, na ordem dada', () => {
    expect(resolveStack(['aws', 'postgresql']).map((item) => item.name)).toEqual([
      'AWS',
      'PostgreSQL',
    ])
    expect(resolveStack([])).toEqual([])
  })

  it('id de stack desconhecido lança erro em vez de sumir', () => {
    const unknown = ['aws', 'cobol'] as unknown as Parameters<typeof resolveStack>[0]
    expect(() => resolveStack(unknown)).toThrow(/cobol/)
  })

  it('com StackId tipado, getStackItem devolve o item sem undefined', () => {
    expectTypeOf(getStackItem('aws')).toEqualTypeOf<StackItem>()
    expectTypeOf(getStackItem('aws' as string)).toEqualTypeOf<StackItem | undefined>()
  })
})
