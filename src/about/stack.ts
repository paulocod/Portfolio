export const STACK_LEVELS = ['daily', 'production', 'familiar'] as const

export type StackLevel = (typeof STACK_LEVELS)[number]

export type StackItem = {
  key: string
  level: StackLevel
  projects: readonly string[]
}

export type StackGroup = {
  key: string
  items: readonly StackItem[]
}

export const STACK: readonly StackGroup[] = [
  {
    key: 'languages',
    items: [{ key: 'typescript', level: 'daily', projects: ['plataforma-de-servicos'] }],
  },
  {
    key: 'data',
    items: [
      { key: 'postgres', level: 'daily', projects: ['plataforma-de-servicos'] },
      { key: 'events', level: 'production', projects: ['plataforma-de-servicos'] },
    ],
  },
  {
    key: 'cloud',
    items: [
      { key: 'aws', level: 'daily', projects: ['rede-de-maquinas', 'infra-como-codigo'] },
      { key: 'terraform', level: 'production', projects: ['infra-como-codigo'] },
      { key: 'cicd', level: 'production', projects: ['pipelines-de-entrega'] },
    ],
  },
  {
    key: 'devices',
    items: [
      { key: 'iot', level: 'production', projects: ['rede-de-maquinas'] },
      { key: 'edge', level: 'familiar', projects: ['rede-de-maquinas'] },
    ],
  },
]
