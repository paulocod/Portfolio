import { contactLinks } from '@/lib/content/contactLinks'
import type { ProjectContent, ProjectHighlight, ProjectSection } from '@/lib/content/projects'
import type { Locale } from '@/lib/i18n/locale'

const SAMPLE_SECTION: Readonly<Record<Locale, string>> = {
  pt: '[Texto de exemplo com duas ou três frases sobre este bloco, em coluna de leitura.]',
  en: '[Sample text with two or three sentences about this block, in a reading column.]',
}

const sampleSections = (locale: Locale): Readonly<Record<ProjectSection, readonly string[]>> => ({
  context: [SAMPLE_SECTION[locale]],
  problem: [SAMPLE_SECTION[locale]],
  constraints: [SAMPLE_SECTION[locale]],
  architecture: [SAMPLE_SECTION[locale]],
  decisions: [SAMPLE_SECTION[locale]],
  result: [SAMPLE_SECTION[locale]],
  'out-of-scope': [SAMPLE_SECTION[locale]],
  learnings: [SAMPLE_SECTION[locale]],
})

const SAMPLE_HIGHLIGHT: Readonly<Record<Locale, ProjectHighlight>> = {
  pt: {
    context: '[Contexto em uma linha.]',
    decision: '[Decisão em uma linha.]',
    result: '[Resultado em uma linha.]',
  },
  en: {
    context: '[Context in one line.]',
    decision: '[Decision in one line.]',
    result: '[Result in one line.]',
  },
}

const SAMPLE_CASE = {
  pt: { role: 'Tech lead', period: '[AAAA]–[AAAA]', outcome: '[N]% menos incidentes' },
  en: { role: 'Tech lead', period: '[AAAA]–[AAAA]', outcome: '[N]% fewer incidents' },
} as const

const DIAGRAM = {
  kind: 'diagram',
  text: {
    pt: { alt: 'Diagrama de arquitetura do caso', caption: 'Figura 1 · visão geral' },
    en: { alt: 'Architecture diagram of the case', caption: 'Figure 1 · overview' },
  },
} as const

export const PROJECTS_DATA: readonly ProjectContent[] = [
  {
    slug: 'plataforma-de-servicos',
    kind: 'case',
    theme: 'backend',
    year: '[AAAA]',
    featured: true,
    repository: contactLinks.github,
    url: 'https://example.com',
    stack: ['typescript', 'nodejs', 'nestjs', 'postgresql', 'kafka', 'aws'],
    visual: DIAGRAM,
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: 'Plataforma de serviços',
        summary: 'Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto.',
        tags: ['TypeScript', 'Eventos', 'Postgres'],
        highlight: {
          context: 'Fronteiras entre serviços sem contrato claro.',
          decision: 'Eventos entre serviços e um banco por serviço.',
          result: '[MÉTRICA] de impacto, medida depois da entrega.',
        },
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: 'Services platform',
        summary: 'Boundaries between services, events and contracts. [METRIC] of impact.',
        tags: ['TypeScript', 'Events', 'Postgres'],
        highlight: {
          context: 'Boundaries between services with no clear contract.',
          decision: 'Events between services and one database per service.',
          result: '[METRIC] of impact, measured after delivery.',
        },
        sections: sampleSections('en'),
      },
    },
  },
  {
    slug: 'rede-de-maquinas',
    kind: 'case',
    theme: 'iot',
    year: '[AAAA]',
    featured: true,
    url: 'https://example.com',
    stack: ['go', 'python', 'aws', 'dynamodb', 'sqs', 'cloudwatch'],
    visual: DIAGRAM,
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: 'Rede de máquinas conectadas',
        summary: 'Identidade, sincronização e atualização de dispositivos em campo.',
        tags: ['IoT', 'AWS', 'Edge'],
        highlight: SAMPLE_HIGHLIGHT.pt,
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: 'Connected machine network',
        summary: 'Identity, sync and updates for devices in the field.',
        tags: ['IoT', 'AWS', 'Edge'],
        highlight: SAMPLE_HIGHLIGHT.en,
        sections: sampleSections('en'),
      },
    },
  },
  {
    slug: 'pagamentos-e-cobranca',
    kind: 'case',
    theme: 'backend',
    year: '[AAAA]',
    featured: true,
    repository: contactLinks.github,
    stack: ['typescript', 'fastify', 'postgresql', 'redis', 'sql'],
    visual: { kind: 'none' },
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: 'Pagamentos e cobrança',
        summary: 'Quem paga, quando e por quê, com regras por país e trilha de auditoria.',
        tags: ['Backend', 'Segurança'],
        highlight: SAMPLE_HIGHLIGHT.pt,
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: 'Payments and billing',
        summary: 'Who pays, when and why, with per-country rules and an audit trail.',
        tags: ['Backend', 'Security'],
        highlight: SAMPLE_HIGHLIGHT.en,
        sections: sampleSections('en'),
      },
    },
  },
  {
    slug: 'infra-como-codigo',
    kind: 'case',
    theme: 'infra',
    year: '[AAAA]',
    featured: false,
    repository: contactLinks.github,
    url: 'https://example.com',
    stack: ['terraform', 'aws', 'bash', 'github-actions', 'cloudwatch'],
    visual: { kind: 'none' },
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: 'Infra como código',
        summary: 'Ambientes reproduzíveis na AWS, com revisão de plano antes de aplicar.',
        tags: ['AWS', 'Terraform'],
        highlight: SAMPLE_HIGHLIGHT.pt,
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: 'Infrastructure as code',
        summary: 'Reproducible environments on AWS, with plan review before apply.',
        tags: ['AWS', 'Terraform'],
        highlight: SAMPLE_HIGHLIGHT.en,
        sections: sampleSections('en'),
      },
    },
  },
  {
    slug: 'pipelines-de-entrega',
    kind: 'case',
    theme: 'infra',
    year: '[AAAA]',
    featured: false,
    stack: ['github-actions', 'docker', 'bash', 'playwright'],
    visual: { kind: 'none' },
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: 'Pipelines de entrega',
        summary: 'Integração e entrega contínuas que travam o que não está verde.',
        tags: ['CI/CD', 'Infra'],
        highlight: SAMPLE_HIGHLIGHT.pt,
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: 'Delivery pipelines',
        summary: 'Continuous integration and delivery that block anything not green.',
        tags: ['CI/CD', 'Infra'],
        highlight: SAMPLE_HIGHLIGHT.en,
        sections: sampleSections('en'),
      },
    },
  },
  {
    slug: 'projeto-pessoal',
    kind: 'open',
    theme: 'open-source',
    year: '[AAAA]',
    featured: false,
    stack: ['rust', 'clickhouse', 'kubernetes', 'react', 'nextjs'],
    repository: contactLinks.github,
    visual: { kind: 'none' },
    text: {
      pt: {
        ...SAMPLE_CASE.pt,
        title: '[Projeto pessoal]',
        summary: 'Espaço para um experimento, uma ferramenta ou uma contribuição aberta.',
        tags: ['[Stack]'],
        highlight: SAMPLE_HIGHLIGHT.pt,
        sections: sampleSections('pt'),
      },
      en: {
        ...SAMPLE_CASE.en,
        title: '[Personal project]',
        summary: 'Room for an experiment, a tool or an open contribution.',
        tags: ['[Stack]'],
        highlight: SAMPLE_HIGHLIGHT.en,
        sections: sampleSections('en'),
      },
    },
  },
]
