import { publishedJournalSlugs } from '../../journal.config'
import { getCaseSlugs } from '../../src/lib/content/projects'

export const LOCALES = ['pt', 'en'] as const

export const THEMES = ['dark', 'light'] as const

export const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
} as const

const [caseSlug] = getCaseSlugs()
const [postSlug] = publishedJournalSlugs()

export const PAGES = [
  { name: 'home', path: '' },
  { name: 'sobre', path: '/sobre' },
  { name: 'experiencia', path: '/experiencia' },
  { name: 'projetos', path: '/projetos' },
  { name: 'projeto', path: `/projetos/${caseSlug}` },
  { name: 'journal', path: '/journal' },
  { name: 'post', path: `/journal/${postSlug}` },
  { name: 'contato', path: '/contato' },
  { name: 'nao-encontrada', path: '/rota-que-nao-existe' },
] as const
