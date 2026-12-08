import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { getPosts } from '@/features/journal/lib/posts'
import { getAuthor } from '@/lib/content/journalAuthors'
import { subjectLabel } from '@/lib/content/journalSubjects'
import { en, pt } from '@/messages'
import RecentPosts from './RecentPosts'

const articles = getPosts('pt')

const render = (locale: 'en' | 'pt', posts?: typeof articles) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <RecentPosts posts={posts} />
    </NextIntlClientProvider>,
  )

const section = (name = 'Posts recentes') => screen.getByRole('region', { name })

const items = () => within(section()).queryAllByRole('listitem')

describe('posts recentes', () => {
  it('é uma seção nomeada pelo h2, com a etiqueta da página de escrita', () => {
    render('pt')
    const heading = within(section()).getByRole('heading', { level: 2 })
    expect(heading.textContent).toBe('Posts recentes')
    expect(section().getAttribute('aria-labelledby')).toBe(heading.id)
    const jp = within(section()).getByText('記事')
    expect(jp.getAttribute('lang')).toBe('ja')
    expect(jp.parentElement?.textContent).toBe('Conteúdo · 記事')
    expect(pt.Home.Posts.Eyebrow).toBe('Conteúdo')
    expect(en.Home.Posts.Eyebrow).toBe('Journal')
    for (const messages of [pt, en]) expect(messages.Home.Posts.Eyebrow).not.toMatch(/Lab/)
  })

  it('usa os dois posts mais recentes do Journal, com link interno do idioma e título h3', () => {
    render('pt')
    const list = items()
    expect(list).toHaveLength(Math.min(2, articles.length))
    list.forEach((item, index) => {
      const post = articles[index]
      const [link] = within(item).getAllByRole('link')
      expect(within(item).getAllByRole('link')).toHaveLength(1)
      expect(link.getAttribute('href')).toBe(`/pt/journal/${post.slug}`)
      expect(link.hasAttribute('target')).toBe(false)
      expect(link.hasAttribute('aria-labelledby')).toBe(false)
      expect(link.hasAttribute('aria-describedby')).toBe(false)
      expect(link.hasAttribute('aria-label')).toBe(false)
      const title = within(link).getByRole('heading', { level: 3 })
      expect(title.textContent).toBe(post.title)
      expect(title.parentElement?.tagName).toBe('DIV')
      expect(link.textContent).toContain(post.summary)
      expect(link.textContent).toContain(`${post.readingMinutes} min`)
    })
    expect(list[0].textContent).toMatch(/\d{2} \p{L}{3}\.? \d{4}/u)
    expect(list[0].querySelector('time')?.getAttribute('dateTime')).toBe(articles[0].date)
  })

  it('cada post traz a figura, a categoria em destaque e o autor com foto redonda e nome', () => {
    render('pt')
    for (const [index, item] of items().entries()) {
      const post = articles[index]
      const lead = item.querySelector('b') as HTMLElement
      expect(lead.textContent).toBe(subjectLabel(post.subject, 'pt'))
      const photo = within(item).getByRole('presentation', { hidden: true }) as HTMLImageElement
      expect(photo.tagName).toBe('IMG')
      expect(photo.getAttribute('alt')).toBe('')
      expect(photo.nextElementSibling?.textContent).toBe(getAuthor(post.author).name)
      expect(photo.parentElement?.textContent).toBe('Paulo Campos')
      const link = within(item).getByRole('link')
      expect(link.firstElementChild?.tagName).toBe('SPAN')
    }
  })

  it('sem artigos mostra um estado vazio honesto, sem lista', () => {
    render('pt', [])
    expect(within(section()).queryByRole('list')).toBeNull()
    expect(within(section()).getByText('Ainda não há posts publicados.').tagName).toBe('P')
    const links = within(section()).getAllByRole('link', { hidden: true })
    expect(links.every((link) => link.getAttribute('href') === '/pt/journal')).toBe(true)
  })

  it('o link do cabeçalho e o botão do fim levam à página de escrita do idioma', () => {
    render('pt')
    const head = within(section()).getByRole('link', { name: 'Ver mais', hidden: true })
    expect(head.getAttribute('href')).toBe('/pt/journal')
    const more = within(section())
      .getAllByRole('link', { hidden: true })
      .find((link) => link.textContent === pt.Home.Posts.More) as HTMLElement
    expect(more.getAttribute('href')).toBe('/pt/journal')
  })

  it('em inglês o título e os links vão para /en', () => {
    render('en')
    const region = section('Recent posts')
    const english = getPosts('en')
    expect(within(region).getByRole('heading', { level: 2 }).textContent).toBe('Recent posts')
    const hrefs = within(region)
      .getAllByRole('link', { hidden: true })
      .map((link) => link.getAttribute('href'))
    expect(hrefs).toContain('/en/journal')
    expect(hrefs).toContain(`/en/journal/${english[0].slug}`)
    for (const href of hrefs) expect(href).toMatch(/^\/en\/journal/)
  })
})

describe('cursor VER nos posts', () => {
  it('o link de cada post da home mostra o cursor VER', () => {
    render('pt')
    const links = within(section())
      .getAllByRole('link', { hidden: true })
      .filter((link) => /\/pt\/journal\/[^/]+$/.test(link.getAttribute('href') ?? ''))
      .filter((link) => !(link.getAttribute('href') ?? '').endsWith('/journal'))
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) expect(link.getAttribute('data-cursor')).toBe('view')
  })
})
