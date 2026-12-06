import { routing } from '@/lib/i18n/routing'
import { messages } from '@/messages'

const PAGES = [
  ['', 'home'],
  ['/sobre', 'about'],
  ['/experiencia', 'experience'],
  ['/projetos', 'projects'],
  ['/journal', 'journal'],
  ['/contato', 'contact'],
  ['/ai-policy', 'aiPolicy'],
] as const

const LANGUAGE_NAMES = { pt: 'Português', en: 'English' } as const

export const buildLlmsTxt = (siteUrl: string): string => {
  const base = siteUrl.replace(/\/+$/, '')
  const { SiteName, Descriptions } = messages[routing.defaultLocale].Seo
  const sections = routing.locales.map((locale) => {
    const { Titles, Seo } = messages[locale]
    const links = PAGES.map(
      ([path, key]) => `- [${Titles[key]}](${base}/${locale}${path}): ${Seo.Descriptions[key]}`,
    )
    return [`## ${LANGUAGE_NAMES[locale]}`, '', ...links].join('\n')
  })
  return [
    `# ${SiteName}`,
    '',
    `> ${Descriptions.home}`,
    '',
    sections.join('\n\n'),
    '',
    `${base}/sitemap.xml`,
    '',
  ].join('\n')
}
