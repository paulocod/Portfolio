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
    expect(visibleText(/<p class="home-head__eyebrow">[\s\S]*?<\/p>/.exec(html)?.[0] ?? '')).toBe(
      'Conteúdo · 記事',
    )
    expect(html).toMatch(/<span lang="ja">記事<\/span>/)
    expect(pt.Home.Posts.Eyebrow).toBe('Conteúdo')
    expect(en.Home.Posts.Eyebrow).toBe('Journal')
    for (const messages of [pt, en]) {
      expect(messages.Home.Posts.Eyebrow).not.toMatch(/Lab/)
    }
  })

  it('usa os dois posts mais recentes do Journal, grandes, com link interno do idioma', () => {
    const items = [...html.matchAll(/<li class="posts__item">([\s\S]*?)<\/li>/g)]
    expect(items).toHaveLength(Math.min(2, articles.length))
    const first = items[0][1]
    expect(first).toContain(`href="/pt/journal/${articles[0].slug}"`)
    expect(first).not.toContain('target="_blank"')
    expect(first).toMatch(
      new RegExp(
        `<a class="posts__link"[^>]* aria-labelledby="post-${articles[0].slug}-title"[^>]*>`,
      ),
    )
    expect(first).toMatch(
      new RegExp(
        `<div class="posts__body">[\\s\\S]*<h3 id="post-${articles[0].slug}-title" class="posts__title">`,
      ),
    )
    expect(first).not.toContain('<span class="posts__body">')
    const text = visibleText(first.replace(/></g, '> <'))
    expect(text).toContain(articles[0].title)
    expect(text).toContain(articles[0].summary)
    expect(text).toContain('10 dez 2026')
    expect(text).toContain(`${articles[0].readingMinutes} min`)
  })

  it('cada post traz a figura, a categoria em destaque e o autor com foto redonda e nome', () => {
    const items = [...html.matchAll(/<li class="posts__item">([\s\S]*?)<\/li>/g)]
    for (const [, item] of items) {
      expect(item).toMatch(/class="post-media [^"]*posts__media"/)
      expect(item).toContain('class="post-meta__lead"')
      expect(item).toMatch(/<img [^>]*class="post-author__photo"/)
      expect(
        visibleText(/<span class="post-author">[\s\S]*?<\/span><\/span>/.exec(item)?.[0] ?? ''),
      ).toBe('Paulo Campos')
    }
  })

  it('post de vídeo sem capa mostra o selo de vídeo na figura', () => {
    const video = { ...articles[0], type: 'video' as const, cover: undefined }
    expect(render('pt', [video])).toContain('<span class="post-media__mark">▶ vídeo</span>')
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
    expect(html).toMatch(/home-head__link"[^>]*>[\s\S]*?Ver mais/)
    expect(render('en')).toContain('href="/en/journal"')
    expect(visibleText(render('en'))).toContain('Recent posts')
  })
})

describe('estilo dos posts', () => {
  const PATH = 'src/home/home-posts.css'
  const body = cssBody(PATH)
  const css = readFileSync(PATH, 'utf8')

  it('uma coluna no celular e duas a partir do tablet, com cartões de borda e sombra dura', () => {
    expect(body('.posts__list')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(body('.posts__list', '@media (min-width: 768px)')).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    expect(body('.posts__link')).toContain('box-shadow: var(--shadow-2)')
    expect(body('.posts__media')).toContain('aspect-ratio: 16 / 8')
  })

  it('a imagem pede meia largura a partir do mesmo ponto em que a grade passa a duas colunas', () => {
    const source = readFileSync('src/home/RecentPosts.tsx', 'utf8')
    expect(source).toContain('sizes="(min-width: 768px) 50vw, 100vw"')
  })

  it('só usa tokens e a escala de espaço', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
    const spacing = [...css.matchAll(/(?:padding|margin|gap)[\w-]*:\s*([^;]+);/g)].map((m) => m[1])
    for (const value of spacing) expect(value).not.toMatch(/\d+(px|rem)/)
  })
})
