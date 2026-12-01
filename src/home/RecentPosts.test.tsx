import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getPosts } from '../journal/posts'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import RecentPosts from './RecentPosts'

const articles = getPosts('pt')

const render = (locale: 'en' | 'pt', posts?: typeof articles) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <RecentPosts posts={posts} />
    </NextIntlClientProvider>,
  )

describe('posts recentes', () => {
  const html = render('pt')

  it('é uma seção nomeada pelo h2, com a etiqueta da página de escrita', () => {
    expect(html).toMatch(/^<section class="home-section posts" aria-labelledby="posts-title">/)
    expect(html).toMatch(/<h2 id="posts-title"[^>]*>Posts recentes<\/h2>/)
    expect(html).toMatch(/<span lang="ja">記事<\/span>/)
    for (const messages of [pt, en]) {
      expect(messages.Home.Posts.Eyebrow).toBe('05 — Journal ·')
      expect(messages.Home.Posts.Eyebrow).not.toMatch(/Lab/)
    }
  })

  it('usa os três posts mais recentes do Journal, com link interno do idioma', () => {
    const items = [...html.matchAll(/<li class="posts__item">([\s\S]*?)<\/li>/g)]
    expect(items).toHaveLength(Math.min(3, articles.length))
    const first = items[0][1]
    expect(first).toContain(`href="/pt/journal/${articles[0].slug}"`)
    expect(first).not.toContain('target="_blank"')
    expect(visibleText(first)).toContain(articles[0].title)
    expect(visibleText(first)).toContain('#Arquitetura')
    expect(visibleText(first)).toContain('10 dez 2026')
  })

  it('a Home não guarda cópia dos posts nas mensagens', () => {
    for (const messages of [pt, en]) {
      expect(messages.Home.Posts).not.toHaveProperty('Tags')
      expect(messages.Home.Posts).not.toHaveProperty('Item')
    }
  })

  it('sem artigos mostra um estado vazio honesto, sem lista', () => {
    const empty = render('pt', [])
    expect(empty).not.toContain('posts__item')
    expect(visibleText(empty)).toContain('Ainda não há posts publicados.')
  })

  it('o link geral leva à página de escrita do idioma', () => {
    expect(html).toMatch(
      /<a [^>]*class="home-head__link"[^>]*href="\/pt\/journal"|<a [^>]*href="\/pt\/journal"[^>]*class="home-head__link"/,
    )
    expect(render('en')).toContain('href="/en/journal"')
    expect(visibleText(render('en'))).toContain('Recent posts')
  })
})

describe('estilo dos posts', () => {
  const PATH = 'src/home/home-posts.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')

  it('uma coluna no celular e três no desktop', () => {
    expect(body('.posts__list')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(body('.posts__list', '@media (min-width: 1024px)')).toContain(
      'grid-template-columns: repeat(3, minmax(0, 1fr))',
    )
  })

  it('só usa tokens e a escala de espaço', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})
