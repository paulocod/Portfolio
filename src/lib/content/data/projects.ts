import type { ProjectContent } from '@/lib/content/projects'

export const PROJECTS_DATA: readonly ProjectContent[] = [
  {
    slug: 'duck-tools',
    theme: 'open-source',
    year: '2025',
    featured: true,
    repository: 'https://github.com/paulocod/ulauncher-duck-tools',
    url: 'https://ext.ulauncher.io/-/github-paulocod-ulauncher-duck-tools',
    stack: ['python'],
    image: {
      src: '/imgs/projects/duck-tools-lista.webp',
      width: 1200,
      height: 600,
      alt: {
        pt: 'Patinho de borracha amarelo ao lado da lista de comandos do Duck Tools no Ulauncher: id, jwt, token, email, pass e hash',
        en: 'Yellow rubber duck next to the Duck Tools command list in Ulauncher: id, jwt, token, email, pass and hash',
      },
    },
    text: {
      pt: {
        title: 'Duck Tools',
        summary:
          'Extensão do Ulauncher que gera dados de teste na hora: UUID, JWT, senha, hash, CPF, CNPJ e mais.',
        tags: ['Python', 'Ulauncher', 'Testes'],
      },
      en: {
        title: 'Duck Tools',
        summary:
          'Ulauncher extension that generates test data on the spot: UUID, JWT, password, hash, CPF, CNPJ and more.',
        tags: ['Python', 'Ulauncher', 'Testing'],
      },
    },
  },
  {
    slug: 'rentbrella',
    theme: 'backend',
    year: '2025',
    featured: true,
    url: 'https://www.rentbrella.com',
    stack: [
      'typescript',
      'nodejs',
      'fastify',
      'postgresql',
      'rabbitmq',
      'aws',
      'terraform',
      'terragrunt',
      'github-actions',
    ],
    image: {
      src: '/imgs/projects/rentbrella-site.webp',
      width: 1200,
      height: 600,
      alt: {
        pt: 'Página inicial da Rentbrella: “Guarda-Chuvas Compartilhados para Cidades Inteligentes”, sobre uma foto de guarda-chuvas roxos com a marca',
        en: 'Rentbrella home page: “Guarda-Chuvas Compartilhados para Cidades Inteligentes” (shared umbrellas for smart cities), over a photo of purple branded umbrellas',
      },
    },
    text: {
      pt: {
        title: 'Rentbrella',
        summary:
          'Sou responsável por toda a tecnologia: plataforma em Node.js e AWS (de cerca de 40 microsserviços para seis), infraestrutura como código e o app, com mais de 500 mil downloads na Play Store.',
        tags: ['Node.js', 'Arquitetura', 'AWS'],
      },
      en: {
        title: 'Rentbrella',
        summary:
          'I’m responsible for all of the technology: the Node.js and AWS platform (from about 40 microservices down to six), infrastructure as code and the app, with over 500,000 downloads on Google Play.',
        tags: ['Node.js', 'Architecture', 'AWS'],
      },
    },
  },
  {
    slug: 'ztl',
    theme: 'open-source',
    year: '2025',
    featured: true,
    repository: 'https://github.com/paulocod/ztl-cli',
    url: 'https://crates.io/crates/ztl-cli',
    stack: ['rust'],
    image: {
      src: '/imgs/projects/ztl.webp',
      width: 1200,
      height: 600,
      alt: {
        pt: 'Cartaz do ztl: “CLI interativa em Rust para rodar scripts do package.json”, com um terminal listando dev, build, test e lint',
        en: 'ztl poster: “interactive Rust CLI to run package.json scripts” (in Portuguese), with a terminal listing dev, build, test and lint',
      },
    },
    text: {
      pt: {
        title: 'ztl',
        summary:
          'CLI interativa em Rust que lista e roda os scripts do package.json, com npm, yarn ou pnpm. Inspirado no ntl.',
        tags: ['Rust', 'CLI', 'Node.js'],
      },
      en: {
        title: 'ztl',
        summary:
          'Interactive Rust CLI that lists and runs the scripts in package.json, with npm, yarn or pnpm. Inspired by ntl.',
        tags: ['Rust', 'CLI', 'Node.js'],
      },
    },
  },
  {
    slug: 'busca-inhire',
    theme: 'backend',
    year: '2024–2025',
    featured: false,
    url: 'https://www.inhire.com.br',
    stack: ['typescript', 'nodejs', 'graphql', 'opensearch', 'typesense', 'dynamodb'],
    image: {
      src: '/imgs/projects/busca-inhire.webp',
      width: 1200,
      height: 630,
      alt: {
        pt: 'Tela do InHire com o quadro de talentos de uma vaga, os filtros de busca e o painel do agente de triagem',
        en: 'InHire screen with a job’s talent board, the search filters and the screening agent panel',
      },
    },
    text: {
      pt: {
        title: 'Busca e filtros do InHire',
        summary:
          'Ferramenta interna de busca e filtros de candidatos, com GraphQL, OpenSearch e Typesense.',
        tags: ['Busca', 'GraphQL', 'OpenSearch'],
      },
      en: {
        title: 'InHire search and filters',
        summary:
          'Internal candidate search and filtering tool, with GraphQL, OpenSearch and Typesense.',
        tags: ['Search', 'GraphQL', 'OpenSearch'],
      },
    },
  },
  {
    slug: 'assinatura-1doc',
    theme: 'backend',
    year: '2022–2024',
    featured: false,
    url: 'https://www.1doc.com.br',
    stack: ['typescript', 'nodejs', 'vue', 'postgresql', 'docker', 'kubernetes'],
    image: {
      src: '/imgs/projects/assinatura-1doc-site.webp',
      width: 1200,
      height: 611,
      alt: {
        pt: 'Tela do 1Doc no navegador: caixa de entrada de documentos do setor, com a lista de ofícios e circulares',
        en: '1Doc screen in the browser: the sector document inbox, with a list of memos and circulars',
      },
    },
    text: {
      pt: {
        title: 'Assinatura eletrônica do 1Doc',
        summary:
          'Plataforma de assinatura de documentos integrada ao Gov.br, com filas prioritárias, lote e microsserviços em Docker e Kubernetes.',
        tags: ['Assinatura', 'Gov.br', 'Microsserviços'],
      },
      en: {
        title: '1Doc e-signature',
        summary:
          'Document signing platform integrated with Gov.br, with priority queues, batch processing and microservices on Docker and Kubernetes.',
        tags: ['E-signature', 'Gov.br', 'Microservices'],
      },
    },
  },
  {
    slug: 'app-1doc',
    theme: 'mobile',
    year: '2022–2024',
    featured: false,
    url: 'https://apps.apple.com/br/app/1doc-atendimento/id1494746128',
    stack: ['flutter'],
    image: {
      src: '/imgs/projects/app-1doc-lojas.webp',
      width: 1200,
      height: 630,
      alt: {
        pt: 'Capturas da App Store do 1Doc Atendimento: tela de boas-vindas, tela de login e lista de localização, com os textos de divulgação do app',
        en: 'App Store screenshots of 1Doc Atendimento: welcome screen, login screen and location list, with the app’s promotional captions',
      },
    },
    text: {
      pt: {
        title: 'App 1Doc Atendimento',
        summary:
          'App parado, sem manutenção, que tinha deixado de funcionar. Atualizamos para a nova versão do Flutter e ele voltou a rodar.',
        tags: ['Mobile', 'Flutter', 'Atualização'],
      },
      en: {
        title: '1Doc Atendimento app',
        summary:
          'An abandoned, unmaintained app that had stopped working. We upgraded it to the new Flutter version and it runs again.',
        tags: ['Mobile', 'Flutter', 'Upgrade'],
      },
    },
  },
  {
    slug: 'jacto-connect',
    theme: 'mobile',
    year: '2020–2022',
    featured: false,
    url: 'https://apps.apple.com/br/app/jacto-connect/id1473424363',
    stack: ['ionic', 'typescript'],
    image: {
      src: '/imgs/projects/jacto-connect-lojas.webp',
      width: 1200,
      height: 630,
      alt: {
        pt: 'Três telas do app Jacto Connect: produtos Jacto, detalhe de um pulverizador e lista de ofertas',
        en: 'Three Jacto Connect app screens: Jacto products, a sprayer detail page and an offers list',
      },
    },
    text: {
      pt: {
        title: 'Jacto Connect',
        summary: 'Melhoria de usabilidade de um app com mais de 100 mil usuários.',
        tags: ['Mobile', 'Ionic', 'Usabilidade'],
      },
      en: {
        title: 'Jacto Connect',
        summary: 'Usability improvements to an app with more than 100 thousand users.',
        tags: ['Mobile', 'Ionic', 'Usability'],
      },
    },
  },
  {
    slug: 'devmenthors',
    theme: 'comunidade',
    year: '2021–2023',
    featured: false,
    url: 'https://devmenthors.com.br',
    stack: ['nodejs', 'react', 'mongodb', 'mysql', 'docker'],
    image: {
      src: '/imgs/projects/devmenthors-home.webp',
      width: 1200,
      height: 630,
      alt: {
        pt: 'Página inicial do DevMenthors, com o título “transformando o futuro uma geração por vez” e o botão “Faça parte!”',
        en: 'DevMenthors home page, with the headline “transformando o futuro uma geração por vez” (transforming the future one generation at a time) and a “Faça parte!” button',
      },
    },
    text: {
      pt: {
        title: 'DevMenthors',
        summary:
          'Programa de mentoria que ajudei a criar na UNIVEM e que orientou mais de 50 estudantes em projetos reais. Dele surgiu o devmenthors.com.br.',
        tags: ['Mentoria', 'Full Stack', 'Comunidade'],
      },
      en: {
        title: 'DevMenthors',
        summary:
          'Mentoring program I helped create at UNIVEM that guided more than 50 students through real projects. devmenthors.com.br grew out of it.',
        tags: ['Mentoring', 'Full Stack', 'Community'],
      },
    },
  },
]
