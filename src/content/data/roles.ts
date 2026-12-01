import type { RoleContent, RoleText } from '../roles'

const SAMPLE_ROLE = {
  pt: {
    headline: '[Resultado em uma linha.]',
    responsibilities: [
      '[Responsabilidade de exemplo, em uma linha.]',
      '[Responsabilidade de exemplo, em uma linha.]',
    ],
    contributions: ['[Parágrafo de exemplo sobre o que você mudou no time e no produto.]'],
  },
  en: {
    headline: '[Result in one line.]',
    responsibilities: [
      '[Sample responsibility, in one line.]',
      '[Sample responsibility, in one line.]',
    ],
    contributions: ['[Sample paragraph about what you changed in the team and the product.]'],
  },
} as const satisfies Record<string, Omit<RoleText, 'company' | 'title' | 'shortTitle'>>

export const ROLES_DATA: readonly RoleContent[] = [
  {
    slug: 'tech-lead',
    start: '[AAAA]',
    stack: ['typescript', 'nestjs', 'kafka', 'aws', 'terraform'],
    text: {
      pt: {
        ...SAMPLE_ROLE.pt,
        company: '[Empresa atual]',
        title: 'Tech lead',
        shortTitle: 'Tech lead',
      },
      en: {
        ...SAMPLE_ROLE.en,
        company: '[Current company]',
        title: 'Tech lead',
        shortTitle: 'Tech lead',
      },
    },
  },
  {
    slug: 'engenheiro-senior',
    start: '[AAAA]',
    end: '[AAAA]',
    stack: ['nodejs', 'postgresql', 'redis', 'docker'],
    text: {
      pt: {
        ...SAMPLE_ROLE.pt,
        company: '[Empresa]',
        title: 'Engenheiro sênior',
        shortTitle: 'Sênior',
      },
      en: {
        ...SAMPLE_ROLE.en,
        company: '[Company]',
        title: 'Senior engineer',
        shortTitle: 'Senior',
      },
    },
  },
  {
    slug: 'engenheiro-pleno',
    start: '[AAAA]',
    end: '[AAAA]',
    stack: ['python', 'sql', 'postgresql'],
    text: {
      pt: {
        ...SAMPLE_ROLE.pt,
        company: '[Empresa]',
        title: 'Engenheiro pleno',
        shortTitle: 'Pleno',
      },
      en: {
        ...SAMPLE_ROLE.en,
        company: '[Company]',
        title: 'Mid-level engineer',
        shortTitle: 'Mid-level',
      },
    },
  },
  {
    slug: 'engenheiro-junior',
    start: '[AAAA]',
    end: '[AAAA]',
    stack: ['react', 'bash'],
    text: {
      pt: {
        ...SAMPLE_ROLE.pt,
        company: '[Empresa]',
        title: 'Engenheiro júnior',
        shortTitle: 'Júnior',
      },
      en: {
        ...SAMPLE_ROLE.en,
        company: '[Company]',
        title: 'Junior engineer',
        shortTitle: 'Junior',
      },
    },
  },
]
