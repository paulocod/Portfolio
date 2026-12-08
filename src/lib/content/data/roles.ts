import type { RoleContent } from '@/lib/content/roles'

export const ROLES_DATA: readonly RoleContent[] = [
  {
    slug: 'rentbrella',
    start: '2025',
    stack: ['nodejs', 'typescript', 'postgresql', 'aws', 'terraform', 'terragrunt'],
    text: {
      pt: {
        company: 'Rentbrella',
        title: 'Head de Tecnologia',
        shortTitle: 'Head de Tecnologia',
        headline: 'Nova arquitetura e infraestrutura de uma rede de 1.300 máquinas.',
        responsibilities: [
          'Cuido da estratégia de tecnologia e produto de uma plataforma de locação com cerca de 1.300 máquinas.',
          'Desenhei a nova arquitetura: de cerca de 40 microsserviços para seis serviços.',
          'Reconstruí a infraestrutura na AWS com Terraform e Terragrunt.',
        ],
        contributions: [
          'Entrei como engenheiro sênior e, dois meses depois, passei a liderar a área. Escrevi cerca de 80% da nova plataforma e organizei revisão, CI/CD e documentação.',
        ],
      },
      en: {
        company: 'Rentbrella',
        title: 'Head of Technology',
        shortTitle: 'Head of Technology',
        headline: 'New architecture and infrastructure for a network of 1,300 machines.',
        responsibilities: [
          'I look after technology and product strategy for a rental platform with about 1,300 machines.',
          'I designed the new architecture: from about 40 microservices down to six services.',
          'I rebuilt the AWS infrastructure with Terraform and Terragrunt.',
        ],
        contributions: [
          'I joined as a senior engineer and, two months later, started leading the area. I wrote about 80% of the new platform and set up review, CI/CD and documentation.',
        ],
      },
    },
  },
  {
    slug: 'inhire',
    start: '2024',
    end: '2025',
    stack: [
      'nodejs',
      'typescript',
      'react',
      'nextjs',
      'graphql',
      'dynamodb',
      'sqs',
      'sns',
      'aws',
      'opensearch',
      'typesense',
      'new-relic',
      'sentry',
      { custom: 'Algolia' },
    ],
    text: {
      pt: {
        company: 'InHire',
        title: 'Engenheiro sênior',
        shortTitle: 'Sênior',
        headline: 'Filtros e busca de uma plataforma de recrutamento.',
        responsibilities: [
          'Desenvolvi funcionalidades da plataforma de recrutamento em Node.js, TypeScript, React e Next.js.',
          'Foco na busca e nos filtros de candidatos, com Algolia e Typesense.',
        ],
        contributions: [
          'Melhorei a experiência de uso e o tempo de resposta da busca, ajudando a reduzir o tempo de contratação.',
        ],
      },
      en: {
        company: 'InHire',
        title: 'Senior engineer',
        shortTitle: 'Senior',
        headline: 'Filters and search for a recruiting platform.',
        responsibilities: [
          'I built features for the recruiting platform in Node.js, TypeScript, React and Next.js.',
          'Focus on candidate search and filters, with Algolia and Typesense.',
        ],
        contributions: [
          'I improved the search user experience and response time, helping reduce time to hire.',
        ],
      },
    },
  },
  {
    slug: '1doc',
    start: '2022',
    end: '2024',
    stack: [
      'nodejs',
      'typescript',
      'vue',
      'postgresql',
      'mysql',
      'jest',
      'docker',
      'kubernetes',
      'aws',
      'new-relic',
      { custom: 'SES' },
    ],
    text: {
      pt: {
        company: '1Doc',
        title: 'Engenheiro pleno',
        shortTitle: 'Pleno',
        headline: 'Plataforma de assinatura eletrônica com integração ao Gov.br.',
        responsibilities: [
          'Principal atuação na plataforma de assinatura eletrônica, integrada ao Gov.br.',
          'Fluxos de assinatura, filas prioritárias e processamento em lote.',
          'Contribuição no 1DOM, o produto do Diário Oficial dos Municípios.',
        ],
        contributions: [
          'Desenhei os microsserviços da plataforma em Docker e Kubernetes e colaborei no app mobile.',
        ],
      },
      en: {
        company: '1Doc',
        title: 'Mid-level engineer',
        shortTitle: 'Mid-level',
        headline: 'E-signature platform integrated with Gov.br.',
        responsibilities: [
          'Main work on the e-signature platform, integrated with Gov.br.',
          'Signature flows, priority queues and batch processing.',
          'Contributions to 1DOM, the product for municipal official gazettes.',
        ],
        contributions: [
          'I designed the platform microservices on Docker and Kubernetes and contributed to the mobile app.',
        ],
      },
    },
  },
  {
    slug: 'grupo-jacto',
    start: '2020',
    end: '2022',
    stack: ['typescript', 'angular', 'ionic', 'graphql', 'dotnet'],
    text: {
      pt: {
        company: 'Grupo Jacto',
        title: 'Engenheiro júnior',
        shortTitle: 'Júnior',
        headline: 'Aplicações de RH usadas por mais de 10 mil pessoas.',
        responsibilities: [
          'Telas web de aplicações de RH em Angular e TypeScript, com APIs GraphQL.',
          'Recursos mobile com Ionic e integração com serviços .NET Core.',
        ],
        contributions: [
          'Trabalhei em aplicações de RH usadas por mais de 10 mil colaboradores e colaborei no Jacto Connect, app com mais de 100 mil usuários.',
        ],
      },
      en: {
        company: 'Grupo Jacto',
        title: 'Junior engineer',
        shortTitle: 'Junior',
        headline: 'HR applications used by more than 10,000 people.',
        responsibilities: [
          'Web screens for HR applications in Angular and TypeScript, with GraphQL APIs.',
          'Mobile features with Ionic and integration with .NET Core services.',
        ],
        contributions: [
          'I worked on HR applications used by more than 10,000 employees and contributed to Jacto Connect, an app with more than 100,000 users.',
        ],
      },
    },
  },
]
