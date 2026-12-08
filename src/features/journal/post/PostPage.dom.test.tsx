import { fireEvent, render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createJournal, getNeighbors, getPost } from '@/features/journal/lib/posts'
import { subjectLabel } from '@/lib/content/journalSubjects'
import { siteUrl } from '@/lib/utils/siteUrl'
import { en, pt } from '@/messages'
import PostFigure from './PostFigure'
import PostPage from './PostPage'

const ARTICLE = '10-conceitos-modernos-em-javascript'
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const VIDEO = 'entrega-pelo-menos-uma-vez'
const videoJournal = createJournal('src/features/journal/fixtures/video')

const wrap = (locale: 'pt' | 'en', node: ReactNode) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en} timeZone="UTC">
      {node}
    </NextIntlClientProvider>,
  )

const open = async (locale: 'pt' | 'en', slug: string) => {
  const source = slug === VIDEO ? videoJournal : { getPost, getNeighbors }
  const post = await source.getPost(locale, slug)
  if (!post) throw new Error('post')
  const view = wrap(locale, <PostPage post={post} neighbors={source.getNeighbors(locale, slug)} />)
  return { post, ...view }
}

const before = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('cabeçalho do post no DOM', () => {
  it('volta ao Journal, com assunto, data, tipo, autor e tempo de leitura', async () => {
    const { post, container } = await open('pt', ARTICLE)
    const back = screen.getByRole('link', { name: 'Voltar ao Conteúdo' })
    expect(back.getAttribute('href')).toBe('/pt/journal')
    expect(back.textContent).toBe('← Conteúdo')
    const time = container.querySelector('time') as HTMLTimeElement
    expect(time.getAttribute('datetime')).toBe(post.date)
    const meta = time.closest('[data-post-meta]') as HTMLElement
    expect(meta.textContent).toMatch(new RegExp(`^${subjectLabel(post.subject, 'pt')}.*artigo`))
    expect(meta.textContent).not.toMatch(/\b(PT|pt-BR|Português)\b/)
    expect(meta.textContent).toContain(`Paulo Campos ${post.readingMinutes} min`)
    const byline = within(meta).getByText('Paulo Campos')
    expect(before(time, byline)).toBe(true)
    expect(meta.querySelector('img')).not.toBeNull()
  })

  it('um h1 só, com o título, e o resumo logo abaixo', async () => {
    const { post } = await open('pt', ARTICLE)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(post.title)
    expect(screen.getByText(post.summary)).toBeTruthy()
  })

  it('o vídeo usa o mesmo cabeçalho, com a tag vídeo', async () => {
    const { container } = await open('pt', VIDEO)
    const meta = container.querySelector('[data-post-meta]') as HTMLElement
    expect(meta.textContent).toMatch(/^Infra.*vídeo/)
    expect(within(meta).getByText('Paulo Campos')).toBeTruthy()
  })

  it('em inglês, o link de volta é do idioma', async () => {
    const { post } = await open('en', ARTICLE)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(post.title)
    const back = screen.getByRole('link', { name: 'Back to the Journal' })
    expect(back.getAttribute('href')).toBe('/en/journal')
  })
})

describe('corpo e lateral do artigo no DOM', () => {
  it('índice "Neste texto" tem um link por h2 do texto e a primeira seção marcada', async () => {
    const { post } = await open('pt', ARTICLE)
    expect(post.headings.length).toBeGreaterThan(1)
    const toc = screen.getByRole('navigation', { name: 'Neste texto' })
    for (const heading of post.headings) {
      const link = within(toc).getByRole('link', { name: heading.text })
      expect(link.getAttribute('href')).toBe(`#${heading.id}`)
      expect(document.getElementById(heading.id)?.tagName).toBe('H2')
    }
    expect(toc.querySelectorAll('[aria-current="location"]')).toHaveLength(1)
  })

  it('o índice fica na lateral, depois do texto', async () => {
    const { post } = await open('pt', ARTICLE)
    const body = document.getElementById(post.headings[0].id) as HTMLElement
    const toc = screen.getByRole('navigation', { name: 'Neste texto' })
    expect(before(body, toc)).toBe(true)
    expect(toc.closest('aside')).not.toBeNull()
  })

  it('links citados com título, domínio e ↗, abrindo fora', async () => {
    const { post } = await open('pt', ARTICLE)
    const sections = screen.getAllByRole('region', { name: 'Links citados' })
    expect(sections.length).toBeGreaterThan(0)
    for (const section of sections) {
      for (const link of post.links) {
        const host = new URL(link.url).hostname.replace(/^www\./, '')
        const anchor = within(section).getByRole('link', {
          name: new RegExp(escapeRegExp(link.label)),
        })
        expect(anchor.getAttribute('href')).toBe(link.url)
        expect(anchor.getAttribute('rel')).toBe('noopener noreferrer')
        expect(anchor.getAttribute('target')).toBe('_blank')
        expect(anchor.textContent).toBe(`${link.label}${host} ↗`)
      }
    }
  })

  it('compartilhar: copiar link, LinkedIn com a URL do post e RSS do idioma', async () => {
    await open('pt', ARTICLE)
    const copy = screen.getAllByRole('button', { name: 'Copiar link' })
    expect(copy.length).toBeGreaterThan(0)
    for (const button of copy) expect(button).toHaveProperty('type', 'button')
    const url = encodeURIComponent(`${siteUrl}/pt/journal/${ARTICLE}`)
    const linkedin = screen.getAllByRole('link', { name: /LinkedIn/ })[0]
    expect(linkedin.getAttribute('href')).toBe(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    )
    expect(
      screen.getAllByRole('link', { name: 'Feed RSS do Conteúdo' })[0].getAttribute('href'),
    ).toBe('/pt/journal/feed.xml')
  })

  it('o botão de assistir ao vídeo conta como post-video-play', async () => {
    const { post } = await open('pt', VIDEO)
    const play = screen.getByRole('link', { name: `Assistir ao vídeo: ${post.title}` })
    expect(play.getAttribute('data-umami-event')).toBe('post-video-play')
  })

  it.each([ARTICLE, VIDEO])('o fim do post %s não traz chamada para o contato', async (slug) => {
    await open('pt', slug)
    const article = screen.getByRole('article')
    for (const link of within(article).queryAllByRole('link', { hidden: true }))
      expect(link.getAttribute('href')).not.toBe('/pt/contato')
    expect(within(article).queryByText(/Gostou\?/)).toBeNull()
  })

  it('anterior e próximo vêm dos vizinhos', async () => {
    await open('pt', ARTICLE)
    const { newer, older } = getNeighbors('pt', ARTICLE)
    if (older) {
      const link = screen.getByRole('link', { name: new RegExp(older.title) })
      expect(link.getAttribute('href')).toBe(`/pt/journal/${older.slug}`)
      expect(link.textContent).toContain('Anterior')
    }
    if (newer) {
      const link = screen.getByRole('link', { name: new RegExp(newer.title) })
      expect(link.getAttribute('href')).toBe(`/pt/journal/${newer.slug}`)
      expect(link.textContent).toContain('Próximo')
    }
    expect(older ?? newer).toBeDefined()
  })

  it('o texto do MDX traz figura numerada e bloco de código', async () => {
    const { container } = await open('pt', ARTICLE)
    expect(screen.getAllByRole('figure').length).toBeGreaterThan(0)
    expect(container.textContent).toMatch(/Figura 1 · /)
    expect(container.querySelector('pre')).not.toBeNull()
  })

  it('o botão de copiar link copia o endereço da página, sem parâmetros nem âncora', async () => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void written.push(text) },
      configurable: true,
    })
    window.history.pushState({}, '', `/pt/journal/${ARTICLE}?utm_source=x#neste-texto`)
    await open('pt', ARTICLE)
    await userEvent.click(screen.getAllByRole('button', { name: 'Copiar link' })[0])
    expect(written).toEqual([`${window.location.origin}/pt/journal/${ARTICLE}`])
    expect(await screen.findAllByRole('button', { name: 'Link copiado' })).not.toHaveLength(0)
    window.history.pushState({}, '', '/')
  })
})

describe('figura no DOM', () => {
  it('moldura com a proporção reservada, legenda numerada e o alt como texto de reserva', () => {
    wrap(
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
    const figure = screen.getByRole('figure')
    expect(within(figure).getByText('Diagrama do fluxo').parentElement).toHaveProperty(
      'style.aspectRatio',
      '1600 / 900',
    )
    expect(screen.getByRole('img', { name: 'Diagrama do fluxo' })).toBeTruthy()
    expect(figure.querySelector('figcaption')?.textContent).toBe('Figura 2 · O fluxo')
  })

  it('a figura pequena se marca como pequena e a comum não', () => {
    wrap(
      'pt',
      <>
        <PostFigure
          src="/imgs/x.svg"
          width={480}
          height={360}
          alt="Pequena"
          caption="P"
          size="small"
        />
        <PostFigure src="/imgs/x.svg" width={480} height={360} alt="Comum" caption="C" />
      </>,
    )
    const [small, regular] = screen.getAllByRole('figure')
    expect(small.getAttribute('data-size')).toBe('small')
    expect(regular.hasAttribute('data-size')).toBe(false)
  })

  describe('carregamento da imagem', () => {
    const figure = (number?: string) =>
      wrap(
        'pt',
        <PostFigure
          src="/imgs/x.svg"
          width={1600}
          height={900}
          alt="Diagrama"
          caption="Legenda"
          number={number}
        />,
      )

    it('a primeira figura do texto carrega já, com prioridade, porque costuma estar na primeira tela', () => {
      figure('1')
      const image = screen.getByRole('img', { name: 'Diagrama' })
      expect(image.getAttribute('loading')).toBe('eager')
      expect(image.getAttribute('fetchpriority')).toBe('high')
    })

    it.each(['2', '3', '10'])('a figura %s carrega só perto da tela', (number) => {
      figure(number)
      const image = screen.getByRole('img', { name: 'Diagrama' })
      expect(image.getAttribute('loading')).toBe('lazy')
      expect(image.getAttribute('fetchpriority')).toBeNull()
    })

    it('sem número, a figura carrega só perto da tela', () => {
      figure()
      expect(screen.getByRole('img', { name: 'Diagrama' }).getAttribute('loading')).toBe('lazy')
    })

    it('o número 1 como número do JavaScript também vale', () => {
      wrap(
        'pt',
        <PostFigure src="/imgs/x.svg" width={10} height={10} alt="Um" caption="L" number={1} />,
      )
      expect(screen.getByRole('img', { name: 'Um' }).getAttribute('loading')).toBe('eager')
    })
  })
})

describe('artigo em vídeo no DOM', () => {
  it('player sob demanda: sem iframe, com link para o YouTube que funciona sem JavaScript', async () => {
    const { post, container } = await open('pt', VIDEO)
    expect(container.querySelector('iframe')).toBeNull()
    const play = screen.getByRole('link', { name: `Assistir ao vídeo: ${post.title}` })
    expect(play.getAttribute('href')).toBe(`https://www.youtube.com/watch?v=${post.video?.id}`)
    expect(screen.queryByText(/Ver no YouTube/i)).toBeNull()
  })

  it('clicar no play troca o link pelo player do vídeo, sem navegar', async () => {
    const { post, container } = await open('pt', VIDEO)
    const play = screen.getByRole('link', { name: `Assistir ao vídeo: ${post.title}` })
    expect(fireEvent.click(play)).toBe(false)
    const frame = container.querySelector('iframe') as HTMLIFrameElement
    expect(frame.title).toBe(`Vídeo: ${post.title}`)
    expect(frame.src).toContain(`youtube-nocookie.com/embed/${post.video?.id}`)
    expect(frame.src).toContain('autoplay=1')
    expect(screen.queryByRole('link', { name: /Assistir ao vídeo/ })).toBeNull()
  })

  it('clicar no play com Ctrl deixa o navegador abrir o YouTube em outra aba', async () => {
    const { post, container } = await open('pt', VIDEO)
    const play = screen.getByRole('link', { name: `Assistir ao vídeo: ${post.title}` })
    expect(fireEvent.click(play, { ctrlKey: true })).toBe(true)
    expect(container.querySelector('iframe')).toBeNull()
  })

  it('capítulos com tempo e título, cada um no instante certo', async () => {
    const { post } = await open('pt', VIDEO)
    const nav = screen.getAllByRole('navigation', { name: 'Capítulos' })[0]
    const demo = within(nav).getByRole('link', { name: /Demonstração/ })
    expect(demo.getAttribute('href')).toBe(
      `https://www.youtube.com/watch?v=${post.video?.id}&t=220`,
    )
    expect(demo.textContent).toBe('03:40 Demonstração')
  })

  it('clicar num capítulo abre o player nesse instante e marca o capítulo, sem navegar', async () => {
    const { container } = await open('pt', VIDEO)
    const nav = screen.getAllByRole('navigation', { name: 'Capítulos' })[0]
    const demo = within(nav).getByRole('link', { name: /Demonstração/ })
    expect(fireEvent.click(demo)).toBe(false)
    const frame = container.querySelector('iframe') as HTMLIFrameElement
    expect(frame.src).toContain('start=220')
    expect(demo.getAttribute('aria-current')).toBe('step')
  })

  it('clicar num capítulo com Ctrl deixa o navegador abrir o YouTube no instante', async () => {
    const { container } = await open('pt', VIDEO)
    const nav = screen.getAllByRole('navigation', { name: 'Capítulos' })[0]
    const demo = within(nav).getByRole('link', { name: /Demonstração/ })
    expect(fireEvent.click(demo, { ctrlKey: true })).toBe(true)
    expect(container.querySelector('iframe')).toBeNull()
    expect(demo.hasAttribute('aria-current')).toBe(false)
  })

  it('o texto do vídeo vem abaixo do player, com índice, capítulos, links e compartilhar na lateral', async () => {
    const { post } = await open('pt', VIDEO)
    const text = screen.getByText('Texto do vídeo')
    const player = screen.getByRole('link', { name: /Assistir ao vídeo/ })
    expect(before(player, text)).toBe(true)
    const aside = screen
      .getByRole('navigation', { name: 'Neste texto' })
      .closest('aside') as HTMLElement
    expect(within(aside).getByRole('navigation', { name: 'Capítulos' })).toBeTruthy()
    for (const link of post.links)
      expect(within(aside).getByRole('link', { name: new RegExp(link.label) })).toBeTruthy()
    expect(within(aside).getByRole('button', { name: 'Copiar link' })).toBeTruthy()
  })
})

describe('ordem de leitura no DOM', () => {
  it('no fluxo do texto, a ordem é a do celular e os ids não se repetem', async () => {
    const { post, container } = await open('pt', VIDEO)
    const main = screen.getByRole('article')
    const body = document.getElementById(post.headings[0].id) as HTMLElement
    const order = [
      within(main).getByRole('link', { name: /Assistir ao vídeo/ }),
      within(main).getByRole('navigation', { name: 'Capítulos', hidden: true }),
      within(main).getByText('Texto do vídeo'),
      body,
      within(main).getByRole('region', { name: 'Links citados', hidden: true }),
      within(main).getByRole('button', { name: 'Copiar link', hidden: true }),
      within(main).getAllByRole('link', { name: /Anterior|Próximo/ })[0],
    ]
    for (let index = 1; index < order.length; index++)
      expect(before(order[index - 1], order[index]), `item ${index}`).toBe(true)
    const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('marcação para a busca no texto', () => {
  it.each([
    ['artigo', ARTICLE],
    ['vídeo', VIDEO],
  ])(
    'no %s, só o texto do post entra no índice, uma vez, com o título como metadado',
    async (_, slug) => {
      const { container, post } = await open('pt', slug)
      const bodies = container.querySelectorAll('[data-pagefind-body]')
      expect(bodies).toHaveLength(1)
      const [body] = bodies
      const headings = screen.getAllByRole('heading', { level: 2 }).filter((h) => body.contains(h))
      expect(headings.length).toBeGreaterThan(0)
      expect(within(body as HTMLElement).queryByRole('navigation')).toBeNull()
      expect(within(body as HTMLElement).queryByRole('link', { name: /LinkedIn/ })).toBeNull()
      const title = container.querySelector('[data-pagefind-meta="title"]')
      expect(title?.textContent).toBe(post.title)
      expect(title?.tagName).toBe('H1')
    },
  )
})
