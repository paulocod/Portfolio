import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { articles } from '../lab/content'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import RecentPosts from './RecentPosts'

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
    expect(html).toMatch(/<span lang="ja">実験<\/span>/)
  })

  it('usa os três primeiros artigos que o site já tem, sem inventar outros', () => {
    const items = [...html.matchAll(/<li class="posts__item">([\s\S]*?)<\/li>/g)]
    expect(items).toHaveLength(Math.min(3, articles.length))
    const first = items[0][1]
    expect(first).toContain(`href="${articles[0].href}"`)
    expect(first).toContain('target="_blank"')
    expect(first).toContain('rel="noopener noreferrer"')
    expect(visibleText(first)).toContain('#arquitetura')
    expect(visibleText(first)).toContain('(abre em nova aba)')
  })

  it('etiqueta, data e título vêm do Lab, sem cópia na Home', () => {
    const first = /<li class="posts__item">([\s\S]*?)<\/li>/.exec(html)?.[1] ?? ''
    expect(visibleText(first)).toContain(pt.Lab.Articles.Item.title)
    expect(visibleText(first)).toContain(pt.Lab.Articles.Item.date)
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
      /<a [^>]*class="home-head__link"[^>]*href="\/pt\/lab"|<a [^>]*href="\/pt\/lab"[^>]*class="home-head__link"/,
    )
    expect(render('en')).toContain('href="/en/lab"')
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
