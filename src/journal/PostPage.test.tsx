import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import PostPage from './PostPage'
import { getPost, getPostSlugs } from './posts'

const slug = getPostSlugs()[0]

const render = async (locale: 'pt' | 'en') => {
  const post = await getPost(locale, slug)
  if (!post) throw new Error('post')
  return {
    post,
    html: renderToString(
      <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
        <PostPage post={post} />
      </NextIntlClientProvider>,
    ),
  }
}

describe('página mínima do post', () => {
  it('título no h1, meta com assunto, data e tempo de leitura, autor e corpo MDX', async () => {
    const { post, html } = await render('pt')
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe(post.title)
    expect(html).toContain(`<time dateTime="${post.date}">`)
    expect(visibleText(html)).toContain(`${post.readingMinutes} min`)
    expect(html).toContain('class="post-author"')
    expect(html).toMatch(/<h2 id="[a-z0-9-]+">[^<]+<\/h2>/)
    expect(html).toContain('href="/pt/journal"')
  })

  it('em inglês, o post e o link de volta do idioma', async () => {
    const { post, html } = await render('en')
    expect(visibleText(html)).toContain(post.title)
    expect(html).toContain('href="/en/journal"')
    expect(visibleText(html)).toContain('Back to the Journal')
  })

  it('a rota gera os slugs publicados nos dois idiomas e não atende outros', async () => {
    const page = await import('../app/[locale]/journal/[slug]/page')
    expect(page.dynamicParams).toBe(false)
    const slugs = getPostSlugs()
    const params = page.generateStaticParams()
    expect(params).toHaveLength(slugs.length * 2)
    expect(params).toEqual(
      expect.arrayContaining([
        ...slugs.map((item) => ({ locale: 'pt', slug: item })),
        ...slugs.map((item) => ({ locale: 'en', slug: item })),
      ]),
    )
  })

  it('o título da aba vem de Titles, pela chave post', async () => {
    const page = await import('../app/[locale]/journal/[slug]/page')
    const post = await getPost('en', slug)
    const metadata = await page.generateMetadata({
      params: Promise.resolve({ locale: 'en', slug }),
    })
    expect(metadata.title).toBe(`${post?.title} · Journal · Paulo Campos`)
    expect(metadata.description).toBe(post?.summary)
  })
})
