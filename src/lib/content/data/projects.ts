import { contactLinks } from '@/lib/content/contactLinks'
import type { ProjectContent } from '@/lib/content/projects'

export const PROJECTS_DATA: readonly ProjectContent[] = [
  {
    slug: 'plataforma-de-servicos',
    theme: 'backend',
    year: '[AAAA]',
    featured: true,
    repository: 'https://github.com/architecture-decision-record/architecture-decision-record',
    url: 'https://example.com',
    stack: ['typescript', 'nodejs', 'fastify', 'postgresql', 'rabbitmq', 'aws'],
    image: {
      src: '/imgs/projects/servicos.svg',
      width: 1200,
      height: 750,
      alt: {
        pt: 'Painel da plataforma de serviços com indicadores e gráfico de barras',
        en: 'Services platform dashboard with metrics and a bar chart',
      },
    },
    text: {
      pt: {
        title: 'Plataforma de serviços',
        summary: 'Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto.',
        tags: ['TypeScript', 'Eventos', 'Postgres'],
      },
      en: {
        title: 'Services platform',
        summary: 'Boundaries between services, events and contracts. [METRIC] of impact.',
        tags: ['TypeScript', 'Events', 'Postgres'],
      },
    },
  },
  {
    slug: 'rede-de-maquinas',
    theme: 'iot',
    year: '[AAAA]',
    featured: true,
    url: 'https://example.com',
    stack: ['go', 'python', 'aws', 'dynamodb', 'sqs', 'cloudwatch'],
    image: {
      src: '/imgs/projects/maquinas.svg',
      width: 1200,
      height: 750,
      alt: {
        pt: 'Mapa da frota de máquinas conectadas com o estado de cada uma',
        en: 'Map of the connected machine fleet with each machine status',
      },
    },
    text: {
      pt: {
        title: 'Rede de máquinas conectadas',
        summary: 'Identidade, sincronização e atualização de dispositivos em campo.',
        tags: ['IoT', 'AWS', 'Edge'],
      },
      en: {
        title: 'Connected machine network',
        summary: 'Identity, sync and updates for devices in the field.',
        tags: ['IoT', 'AWS', 'Edge'],
      },
    },
  },
  {
    slug: 'pagamentos-e-cobranca',
    theme: 'backend',
    year: '[AAAA]',
    featured: true,
    repository: contactLinks.github,
    stack: ['typescript', 'fastify', 'postgresql', 'redis', 'sql'],
    image: {
      src: '/imgs/projects/pagamentos.svg',
      width: 1200,
      height: 750,
      alt: {
        pt: 'Tabela de cobranças com valor, estado e data',
        en: 'Billing table with amount, status and date',
      },
    },
    text: {
      pt: {
        title: 'Pagamentos e cobrança',
        summary: 'Quem paga, quando e por quê, com regras por país e trilha de auditoria.',
        tags: ['Backend', 'Segurança'],
      },
      en: {
        title: 'Payments and billing',
        summary: 'Who pays, when and why, with per-country rules and an audit trail.',
        tags: ['Backend', 'Security'],
      },
    },
  },
  {
    slug: 'infra-como-codigo',
    theme: 'infra',
    year: '[AAAA]',
    featured: false,
    repository: 'https://github.com/architecture-decision-record/architecture-decision-record',
    url: 'https://example.com',
    stack: ['terraform', 'aws', 'bash', 'github-actions', 'cloudwatch'],
    image: {
      src: '/imgs/projects/infra.svg',
      width: 1200,
      height: 750,
      alt: {
        pt: 'Saída de um plano do Terraform com mudanças em verde e vermelho',
        en: 'Terraform plan output with changes in green and red',
      },
    },
    text: {
      pt: {
        title: 'Infra como código',
        summary: 'Ambientes reproduzíveis na AWS, com revisão de plano antes de aplicar.',
        tags: ['AWS', 'Terraform'],
      },
      en: {
        title: 'Infrastructure as code',
        summary: 'Reproducible environments on AWS, with plan review before apply.',
        tags: ['AWS', 'Terraform'],
      },
    },
  },
  {
    slug: 'pipelines-de-entrega',
    theme: 'infra',
    year: '[AAAA]',
    featured: false,
    stack: ['github-actions', 'docker', 'bash', 'playwright'],
    text: {
      pt: {
        title: 'Pipelines de entrega',
        summary: 'Integração e entrega contínuas que travam o que não está verde.',
        tags: ['CI/CD', 'Infra'],
      },
      en: {
        title: 'Delivery pipelines',
        summary: 'Continuous integration and delivery that block anything not green.',
        tags: ['CI/CD', 'Infra'],
      },
    },
  },
  {
    slug: 'projeto-pessoal',
    theme: 'open-source',
    year: '[AAAA]',
    featured: false,
    repository: contactLinks.github,
    stack: ['rust', 'clickhouse', 'kubernetes', 'react', 'nextjs'],
    text: {
      pt: {
        title: '[Projeto pessoal]',
        summary: 'Espaço para um experimento, uma ferramenta ou uma contribuição aberta.',
        tags: ['[Stack]'],
      },
      en: {
        title: '[Personal project]',
        summary: 'Room for an experiment, a tool or an open contribution.',
        tags: ['[Stack]'],
      },
    },
  },
]
