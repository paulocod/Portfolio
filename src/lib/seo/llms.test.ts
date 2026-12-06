import { describe, expect, it } from 'vitest'
import { routing } from '@/lib/i18n/routing'
import { en, messages, pt } from '@/messages'
import { buildLlmsTxt } from './llms'

const base = 'https://example.test'

describe('llms.txt', () => {
  const text = buildLlmsTxt(base)

  it('abre com o nome e a descrição do site', () => {
    const { SiteName, Descriptions } = messages[routing.defaultLocale].Seo
    expect(text.startsWith(`# ${SiteName}\n\n> ${Descriptions.home}\n`)).toBe(true)
  })

  it.each(['pt', 'en'] as const)('lista as páginas principais em %s com URL absoluta', (locale) => {
    const messages = locale === 'pt' ? pt : en
    for (const [path, key] of [
      ['', 'home'],
      ['/sobre', 'about'],
      ['/experiencia', 'experience'],
      ['/projetos', 'projects'],
      ['/journal', 'journal'],
      ['/contato', 'contact'],
      ['/ai-policy', 'aiPolicy'],
    ] as const) {
      expect(text).toContain(
        `- [${messages.Titles[key]}](${base}/${locale}${path}): ${messages.Seo.Descriptions[key]}`,
      )
    }
  })

  it('não usa o aviso de página não encontrada como página principal', () => {
    expect(text).not.toContain(pt.Seo.Descriptions.notFound)
  })

  it('separa as seções por uma linha em branco', () => {
    expect(text).toMatch(/[^\n]\n\n## English\n\n- /)
    expect(text).toMatch(/[^\n]\n\n## Português\n\n- /)
  })

  it('aponta o sitemap', () => {
    expect(text).toContain(`${base}/sitemap.xml`)
  })

  it('termina com uma quebra de linha', () => {
    expect(text.endsWith('\n')).toBe(true)
  })
})
