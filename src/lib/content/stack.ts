export const STACK_CATEGORIES = [
  'languages',
  'data',
  'cloud',
  'observability',
  'frameworks',
] as const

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
  { id: 'javascript', name: 'JavaScript', category: 'languages', level: 'daily' },
  { id: 'sql', name: 'SQL', category: 'languages', level: 'daily' },
  { id: 'python', name: 'Python', category: 'languages', level: 'production' },
  { id: 'go', name: 'Go', category: 'languages', level: 'production' },
  { id: 'dotnet', name: 'C# / .NET', category: 'languages', level: 'production' },
  { id: 'bash', name: 'Bash', category: 'languages', level: 'production' },
  { id: 'rust', name: 'Rust', category: 'languages', level: 'learning' },
  { id: 'postgresql', name: 'PostgreSQL', category: 'data', level: 'daily' },
  { id: 'redis', name: 'Redis', category: 'data', level: 'daily' },
  { id: 'sqs', name: 'SQS', category: 'data', level: 'daily' },
  { id: 'sns', name: 'SNS', category: 'data', level: 'daily' },
  { id: 'mysql', name: 'MySQL', category: 'data', level: 'production' },
  { id: 'mongodb', name: 'MongoDB', category: 'data', level: 'production' },
  { id: 'dynamodb', name: 'DynamoDB', category: 'data', level: 'production' },
  { id: 'rabbitmq', name: 'RabbitMQ', category: 'data', level: 'production' },
  { id: 'opensearch', name: 'OpenSearch', category: 'data', level: 'production' },
  { id: 'typesense', name: 'Typesense', category: 'data', level: 'production' },
  { id: 'clickhouse', name: 'ClickHouse', category: 'data', level: 'production' },
  { id: 'aws', name: 'AWS', category: 'cloud', level: 'daily' },
  { id: 'terraform', name: 'Terraform', category: 'cloud', level: 'daily' },
  { id: 'docker', name: 'Docker', category: 'cloud', level: 'daily' },
  { id: 'git', name: 'Git', category: 'cloud', level: 'daily' },
  { id: 'linux', name: 'Linux', category: 'cloud', level: 'daily' },
  { id: 'vercel', name: 'Vercel', category: 'cloud', level: 'daily' },
  { id: 'terragrunt', name: 'Terragrunt', category: 'cloud', level: 'production' },
  { id: 'kubernetes', name: 'Kubernetes', category: 'cloud', level: 'production' },
  { id: 'github-actions', name: 'GitHub Actions', category: 'cloud', level: 'production' },
  { id: 'opentelemetry', name: 'OpenTelemetry', category: 'observability', level: 'daily' },
  { id: 'cloudwatch', name: 'CloudWatch', category: 'observability', level: 'daily' },
  { id: 'grafana', name: 'Grafana', category: 'observability', level: 'production' },
  { id: 'prometheus', name: 'Prometheus', category: 'observability', level: 'production' },
  { id: 'new-relic', name: 'New Relic', category: 'observability', level: 'production' },
  { id: 'sentry', name: 'Sentry', category: 'observability', level: 'production' },
  { id: 'nodejs', name: 'Node.js', category: 'frameworks', level: 'daily' },
  { id: 'react', name: 'React', category: 'frameworks', level: 'daily' },
  { id: 'nextjs', name: 'Next.js', category: 'frameworks', level: 'daily' },
  { id: 'react-native', name: 'React Native', category: 'frameworks', level: 'daily' },
  { id: 'fastify', name: 'Fastify', category: 'frameworks', level: 'daily' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'frameworks', level: 'daily' },
  { id: 'storybook', name: 'Storybook', category: 'frameworks', level: 'daily' },
  { id: 'testing-library', name: 'Testing Library', category: 'frameworks', level: 'daily' },
  { id: 'vitest', name: 'Vitest', category: 'frameworks', level: 'daily' },
  { id: 'vue', name: 'Vue.js', category: 'frameworks', level: 'production' },
  { id: 'angular', name: 'Angular', category: 'frameworks', level: 'production' },
  { id: 'ionic', name: 'Ionic', category: 'frameworks', level: 'production' },
  { id: 'flutter', name: 'Flutter', category: 'frameworks', level: 'production' },
  { id: 'graphql', name: 'GraphQL', category: 'frameworks', level: 'production' },
  { id: 'jest', name: 'Jest', category: 'frameworks', level: 'production' },
  { id: 'playwright', name: 'Playwright', category: 'frameworks', level: 'production' },
] as const satisfies readonly StackItem[]

export type StackId = (typeof STACK)[number]['id']

const byId: ReadonlyMap<string, StackItem> = new Map(STACK.map((item) => [item.id, item]))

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
