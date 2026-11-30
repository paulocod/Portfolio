export type ProjectKind = 'case' | 'open'

export type ProjectEntry = {
  slug: string
  kind: ProjectKind
}

export const OPEN_SOURCE_URL = 'https://github.com/paulocod'

export const projects: readonly ProjectEntry[] = [
  { slug: 'plataforma-de-servicos', kind: 'case' },
  { slug: 'rede-de-maquinas', kind: 'case' },
  { slug: 'pagamentos-e-cobranca', kind: 'case' },
  { slug: 'infra-como-codigo', kind: 'case' },
  { slug: 'pipelines-de-entrega', kind: 'case' },
  { slug: 'projeto-pessoal', kind: 'open' },
]
