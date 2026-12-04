import { messages } from '../../messages'
import { routing } from '../i18n/routing'

const PAGES = [
  ['', 'home'],
  ['/sobre', 'about'],
  ['/experiencia', 'experience'],
  ['/projetos', 'projects'],
  ['/journal', 'journal'],
  ['/contato', 'contact'],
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
