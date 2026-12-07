import { describe, expect, it } from 'vitest'
import { createJournal } from '@/features/journal/lib/posts'
import { routing } from '@/lib/i18n/routing'
import { en, messages, pt } from '@/messages'
import { buildLlmsTxt, LLMS_POSTS_LIMIT } from './llms'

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

describe('llms.txt com os posts', () => {
  const fixture = createJournal('src/features/journal/fixtures/ok')
  const posts = { pt: fixture.getPosts('pt'), en: fixture.getPosts('en') }
  const text = buildLlmsTxt(base, posts)
  const section = (locale: 'pt' | 'en') => {
    const name = locale === 'pt' ? 'Português' : 'English'
    return text.split(`## ${name}\n`)[1].split('\n## ')[0]
  }

  it.each(['pt', 'en'] as const)('em %s, lista cada post com o markdown e o resumo', (locale) => {
    expect(posts[locale].length).toBeGreaterThan(0)
    for (const post of posts[locale])
      expect(section(locale)).toContain(
        `- [${post.title}](${base}/${locale}/journal/${post.slug}.md): ${post.summary}`,
      )
  })

  it.each(['pt', 'en'] as const)('em %s, os posts ficam sob o título do Journal', (locale) => {
    const messages = locale === 'pt' ? pt : en
    expect(section(locale)).toContain(`\n\n### ${messages.Journal.Title}\n\n- [`)
  })

  it('não mistura os posts de um idioma na seção do outro', () => {
    const onlyPt = buildLlmsTxt(base, { pt: posts.pt, en: [] })
    const part = (name: string) => onlyPt.split(`## ${name}\n`)[1].split('\n## ')[0]
    expect(part('English')).not.toContain('.md)')
    expect(part('Português')).toContain('.md)')
  })

  it('lista só os mais novos, até o limite', () => {
    const [first] = posts.pt
    const many = Array.from({ length: LLMS_POSTS_LIMIT + 5 }, (_, index) => ({
      ...first,
      slug: `post-${index}`,
    }))
    const limited = buildLlmsTxt(base, { pt: many, en: [] })
    expect(limited).toContain('/pt/journal/post-0.md')
    expect(limited).toContain(`/pt/journal/post-${LLMS_POSTS_LIMIT - 1}.md`)
    expect(limited).not.toContain(`/pt/journal/post-${LLMS_POSTS_LIMIT}.md`)
  })

  it('sem posts, não abre a seção do Journal', () => {
    expect(buildLlmsTxt(base)).not.toContain('###')
    expect(buildLlmsTxt(base, { pt: [], en: [] })).not.toContain('###')
  })

  it('continua apontando o sitemap no fim e terminando com quebra de linha', () => {
    expect(text.trimEnd().endsWith(`${base}/sitemap.xml`)).toBe(true)
    expect(text.endsWith('\n')).toBe(true)
  })
})
