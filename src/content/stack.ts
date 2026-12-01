export const STACK_CATEGORIES = ['languages', 'data', 'cloud', 'frameworks'] as const

export type StackCategory = (typeof STACK_CATEGORIES)[number]

export const STACK_LEVELS = ['daily', 'production', 'learning'] as const

export type StackLevel = (typeof STACK_LEVELS)[number]

export type StackItem = {
  readonly id: string
  readonly name: string
  readonly category: StackCategory
  readonly level: StackLevel
}

export const STACK = [
  { id: 'typescript', name: 'TypeScript', category: 'languages', level: 'daily' },
  { id: 'python', name: 'Python', category: 'languages', level: 'production' },
  { id: 'go', name: 'Go', category: 'languages', level: 'production' },
  { id: 'sql', name: 'SQL', category: 'languages', level: 'daily' },
  { id: 'rust', name: 'Rust', category: 'languages', level: 'learning' },
  { id: 'bash', name: 'Bash', category: 'languages', level: 'production' },
  { id: 'postgresql', name: 'PostgreSQL', category: 'data', level: 'daily' },
  { id: 'redis', name: 'Redis', category: 'data', level: 'production' },
  { id: 'dynamodb', name: 'DynamoDB', category: 'data', level: 'production' },
  { id: 'kafka', name: 'Kafka', category: 'data', level: 'production' },
  { id: 'sqs', name: 'SQS', category: 'data', level: 'production' },
  { id: 'clickhouse', name: 'ClickHouse', category: 'data', level: 'learning' },
  { id: 'aws', name: 'AWS', category: 'cloud', level: 'production' },
  { id: 'terraform', name: 'Terraform', category: 'cloud', level: 'production' },
  { id: 'docker', name: 'Docker', category: 'cloud', level: 'daily' },
  { id: 'kubernetes', name: 'Kubernetes', category: 'cloud', level: 'learning' },
  { id: 'github-actions', name: 'GitHub Actions', category: 'cloud', level: 'daily' },
  { id: 'cloudwatch', name: 'CloudWatch', category: 'cloud', level: 'production' },
  { id: 'nodejs', name: 'Node.js', category: 'frameworks', level: 'daily' },
  { id: 'nestjs', name: 'NestJS', category: 'frameworks', level: 'daily' },
  { id: 'fastify', name: 'Fastify', category: 'frameworks', level: 'production' },
  { id: 'react', name: 'React', category: 'frameworks', level: 'production' },
  { id: 'nextjs', name: 'Next.js', category: 'frameworks', level: 'production' },
  { id: 'playwright', name: 'Playwright', category: 'frameworks', level: 'production' },
] as const satisfies readonly StackItem[]

export type StackId = (typeof STACK)[number]['id']

const byId: ReadonlyMap<string, StackItem> = new Map(STACK.map((item) => [item.id, item]))

export const isStackId = (value: string): value is StackId => byId.has(value)

export function getStackItem(id: StackId): StackItem
export function getStackItem(id: string): StackItem | undefined
export function getStackItem(id: string): StackItem | undefined {
  return byId.get(id)
}

export const resolveStack = (ids: readonly StackId[]): readonly StackItem[] =>
  ids.map((id) => {
    const item = byId.get(id)
    if (!item) throw new Error(`Item de stack desconhecido: ${id}`)
    return item
  })

export const getStackByCategory = (): readonly {
  category: StackCategory
  items: readonly StackItem[]
}[] =>
  STACK_CATEGORIES.map((category) => ({
    category,
    items: STACK.filter((item) => item.category === category),
  }))

export const getStackByLevel = (level: StackLevel): readonly StackItem[] =>
  STACK.filter((item) => item.level === level)
