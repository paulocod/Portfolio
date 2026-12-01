import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import { siteUrl } from '../utils/siteUrl'
import PostFigure from './PostFigure'
import PostPage from './PostPage'
import { getNeighbors, getPost, getPostSlugs, getPosts } from './posts'

const ARTICLE = 'idempotencia-em-apis-de-pagamento'
const VIDEO = 'entrega-pelo-menos-uma-vez'

const wrap = (locale: 'pt' | 'en', node: ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en} timeZone="UTC">
      {node}
    </NextIntlClientProvider>,
  )

const render = async (locale: 'pt' | 'en', slug: string) => {
  const post = await getPost(locale, slug)
  if (!post) throw new Error('post')
  return {
    post,
    html: wrap(locale, <PostPage post={post} neighbors={getNeighbors(locale, slug)} />),
  }
}

const section = (html: string, className: string) => {
  const start = html.search(new RegExp(`class="${className}[" ]`))
  if (start < 0) return ''
  const tag = html.lastIndexOf('<', start)
  const name = /^<([a-z0-9]+)/.exec(html.slice(tag))?.[1] ?? 'div'
  let depth = 0
  const pattern = new RegExp(`<(/?)${name}[\\s>]`, 'g')
  pattern.lastIndex = tag
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    depth += match[1] ? -1 : 1
    if (depth === 0) return html.slice(tag, match.index + name.length + 3)
  }
  return html.slice(tag)
}

describe('cabeçalho do post', () => {
  it('volta ao Journal, assunto, data e tipo, sem idioma, e à direita autor e tempo de leitura', async () => {
    const { post, html } = await render('pt', ARTICLE)
    const back = /<a[^>]*class="post-page__back"[^>]*>[\s\S]*?<\/a>/.exec(html)?.[0] ?? ''
    expect(back).toContain('href="/pt/journal"')
    expect(back).toContain('aria-label="Voltar ao Journal"')
    expect(visibleText(back)).toBe('← Journal')
    const meta = section(html, 'post-page__meta')
    expect(visibleText(section(meta, 'post-page__tags'))).toMatch(/^Arquitetura.*artigo$/)
    expect(meta).toContain(`<time dateTime="${post.date}">`)
    expect(visibleText(meta)).not.toMatch(/\b(PT|pt-BR|Português)\b/)
    const byline = section(meta, 'post-page__byline')
    expect(byline).toContain('class="post-author__photo"')
    expect(visibleText(byline)).toBe(`Paulo Campos · ${post.readingMinutes} min`)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe(post.title)
    expect(visibleText(section(html, 'post-page__summary'))).toBe(post.summary)
  })

  it('o vídeo usa o mesmo cabeçalho, com a tag vídeo', async () => {
    const { html } = await render('pt', VIDEO)
    expect(visibleText(section(html, 'post-page__tags'))).toMatch(/^Infra.*vídeo$/)
    expect(section(html, 'post-page__byline')).toContain('class="post-author__photo"')
  })

  it('em inglês, o post e o link de volta do idioma', async () => {
    const { post, html } = await render('en', ARTICLE)
    expect(visibleText(html)).toContain(post.title)
    expect(html).toContain('href="/en/journal"')
    expect(html).toContain('aria-label="Back to the Journal"')
  })
})

describe('corpo e lateral do artigo', () => {
  it('índice "Neste texto" com os h2 do texto e a primeira seção marcada', async () => {
    const { post, html } = await render('pt', ARTICLE)
    const toc = section(html, 'post-toc')
    expect(toc).toContain('aria-label="Neste texto"')
    expect(post.headings.length).toBeGreaterThan(1)
    for (const heading of post.headings) {
      expect(toc).toContain(`href="#${heading.id}"`)
      expect(html).toContain(`<h2 id="${heading.id}">`)
    }
    expect(toc.match(/aria-current="location"/g)).toHaveLength(1)
  })

  it('o índice, os links e o compartilhar ficam na lateral, depois do texto', async () => {
    const { html } = await render('pt', ARTICLE)
    const aside = section(html, 'post-page__side')
    expect(aside).toContain('class="post-toc')
    expect(aside).toContain('class="post-links')
    expect(aside).toContain('class="post-share')
    expect(html.indexOf('class="post-page__side')).toBeGreaterThan(html.indexOf('class="post-body'))
  })

  it('links citados com título, domínio e ↗, abrindo fora', async () => {
    const { post, html } = await render('pt', ARTICLE)
    const links = section(html, 'post-links')
    expect(visibleText(links)).toContain('Links citados')
    for (const link of post.links) {
      const host = new URL(link.url).hostname.replace(/^www\./, '')
      expect(links).toContain(`href="${link.url}"`)
      expect(visibleText(links)).toContain(`${link.label}${host} ↗`)
    }
    expect(links).toContain('rel="noopener noreferrer"')
  })

  it('compartilhar: copiar link, LinkedIn com a URL do post e RSS do idioma', async () => {
    const { html } = await render('pt', ARTICLE)
    const share = section(html, 'post-share')
    expect(visibleText(share)).toContain('Compartilhar')
    expect(share).toMatch(/<button[^>]*type="button"[^>]*>Copiar link<\/button>/)
    const url = encodeURIComponent(`${siteUrl}/pt/journal/${ARTICLE}`)
    expect(share).toContain(`href="https://www.linkedin.com/sharing/share-offsite/?url=${url}"`)
    expect(share).toContain('href="/pt/journal/feed.xml"')
  })

  it('"Falar comigo" leva ao contato e anterior e próximo vêm dos vizinhos', async () => {
    const { html } = await render('pt', ARTICLE)
    const cta = section(html, 'post-cta')
    expect(visibleText(cta)).toContain('Gostou? Vamos conversar')
    expect(cta).toContain('href="/pt/contato"')
    expect(visibleText(cta)).toContain('Falar comigo →')
    const { newer, older } = getNeighbors('pt', ARTICLE)
    const nav = section(html, 'post-neighbors')
    if (older) {
      expect(nav).toContain(`href="/pt/journal/${older.slug}"`)
      expect(visibleText(nav)).toContain(`← Anterior ${older.title}`)
    }
    if (newer) {
      expect(nav).toContain(`href="/pt/journal/${newer.slug}"`)
      expect(visibleText(nav)).toContain(`Próximo → ${newer.title}`)
    }
    expect(older ?? newer).toBeDefined()
  })

  it('o texto do MDX traz figura numerada e bloco de código', async () => {
    const { html } = await render('pt', ARTICLE)
    const body = section(html, 'post-body')
    expect(visibleText(body)).toMatch(/Figura 1 · /)
    expect(body).toMatch(/<pre[\s>]/)
  })
})

describe('figura', () => {
  it('moldura com a proporção reservada, legenda numerada e o alt visível se a imagem falhar', () => {
    const html = wrap(
      'pt',
      <PostFigure
        src="/imgs/x.svg"
        width={1600}
        height={900}
        alt="Diagrama do fluxo"
        caption="O fluxo"
        number="2"
      />,
    )
    expect(html).toMatch(/<figure class="post-figure"/)
    expect(html).toContain('aspect-ratio:1600 / 900')
    expect(visibleText(section(html, 'post-figure__fallback'))).toBe('Diagrama do fluxo')
    expect(html).toContain('alt="Diagrama do fluxo"')
    expect(visibleText(/<figcaption[\s\S]*?<\/figcaption>/.exec(html)?.[0] ?? '')).toBe(
      'Figura 2 · O fluxo',
    )
  })
})

describe('artigo em vídeo', () => {
  it('player sob demanda: sem iframe no HTML, link para o YouTube que funciona sem JavaScript', async () => {
    const { post, html } = await render('pt', VIDEO)
    const player = section(html, 'post-video')
    expect(player).not.toContain('<iframe')
    expect(player).toContain(`href="https://www.youtube.com/watch?v=${post.video?.id}"`)
    expect(visibleText(player)).toContain(`Assistir ao vídeo: ${post.title}`)
    expect(visibleText(html)).not.toMatch(/Ver no YouTube/i)
  })

  it('capítulos com tempo e título, cada um no instante certo', async () => {
    const { post, html } = await render('pt', VIDEO)
    const chapters = section(html, 'post-chapters')
    expect(visibleText(chapters)).toContain('Capítulos')
    expect(chapters).toContain(`href="https://www.youtube.com/watch?v=${post.video?.id}&amp;t=220"`)
    expect(visibleText(chapters)).toContain('03:40 Demonstração')
  })

  it('o texto do vídeo vem abaixo do player, com índice, capítulos, links e compartilhar na lateral', async () => {
    const { post, html } = await render('pt', VIDEO)
    expect(html.indexOf('Texto do vídeo')).toBeGreaterThan(html.indexOf('class="post-video'))
    const aside = section(html, 'post-page__side')
    expect(aside).toContain('class="post-toc')
    expect(aside).toContain('class="post-chapters')
    for (const link of post.links) expect(section(html, 'post-links')).toContain(link.url)
    expect(section(html, 'post-share')).toContain('Copiar link')
  })
})

describe('ordem de leitura', () => {
  it('no fluxo do texto, o DOM segue a ordem do celular e os ids não se repetem', async () => {
    const { html } = await render('pt', VIDEO)
    const main = section(html, 'post-page__main')
    const marks = [
      'class="post-video',
      'class="post-chapters',
      'Texto do vídeo',
      'class="post-body',
      'class="post-links',
      'class="post-share',
      'class="post-cta',
      'class="post-neighbors',
    ].map((mark) => main.indexOf(mark))
    expect(marks.every((index) => index >= 0)).toBe(true)
    expect([...marks].sort((a, b) => a - b)).toEqual(marks)
    expect(section(main.slice(main.indexOf('class="post-body')), 'post-page__inline')).toContain(
      'class="post-links',
    )
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('hidratação', () => {
  const client = (name: string) =>
    readFileSync(`src/journal/${name}.tsx`, 'utf8').startsWith("'use client'")

  it('só o índice, o copiar link e o vídeo são de cliente', () => {
    expect(client('PostToc')).toBe(true)
    expect(client('CopyLink')).toBe(true)
    expect(client('PostVideo')).toBe(true)
    expect(client('PostChapters')).toBe(true)
    for (const name of ['PostPage', 'PostFigure', 'PostShare', 'PostLinks', 'PostNeighbors'])
      expect(client(name)).toBe(false)
  })

  it('o player só cria o iframe do youtube-nocookie depois do clique', () => {
    const source = readFileSync('src/journal/PostVideo.tsx', 'utf8')
    expect(source).toContain('https://www.youtube-nocookie.com/embed/')
    expect(source).toContain('preventDefault()')
  })
})

describe('rota', () => {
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
    expect(getPosts('pt').map((post) => post.slug)).toContain(ARTICLE)
  })

  it('o título da aba vem de Titles, pela chave post', async () => {
    const page = await import('../app/[locale]/journal/[slug]/page')
    const post = await getPost('en', ARTICLE)
    const metadata = await page.generateMetadata({
      params: Promise.resolve({ locale: 'en', slug: ARTICLE }),
    })
    expect(metadata.title).toBe(`${post?.title} · Journal · Paulo Campos`)
    expect(metadata.description).toBe(post?.summary)
  })

  it('a página passa os vizinhos do post', () => {
    const page = readFileSync('src/app/[locale]/journal/[slug]/page.tsx', 'utf8')
    expect(page).toContain('getNeighbors(')
  })
})
