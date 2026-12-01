export type ProjectKind = 'case' | 'open'

export type ProjectTheme = 'backend' | 'infra' | 'iot' | 'open-source'

export type ProjectEntry = {
  slug: string
  kind: ProjectKind
  theme: ProjectTheme
}

export const OPEN_SOURCE_URL = 'https://github.com/paulocod'

export const projects: readonly ProjectEntry[] = [
  { slug: 'plataforma-de-servicos', kind: 'case', theme: 'backend' },
  { slug: 'rede-de-maquinas', kind: 'case', theme: 'iot' },
  { slug: 'pagamentos-e-cobranca', kind: 'case', theme: 'backend' },
  { slug: 'infra-como-codigo', kind: 'case', theme: 'infra' },
  { slug: 'pipelines-de-entrega', kind: 'case', theme: 'infra' },
  { slug: 'projeto-pessoal', kind: 'open', theme: 'open-source' },
]
