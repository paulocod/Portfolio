import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import Hero from './Hero'

vi.mock('@/lib/scene/IsoCanvas', () => ({
  default: () => <canvas data-testid="cena-3d" />,
}))

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => ({}),
  })
})

const wrap = (locale: 'en' | 'pt', node: ReactNode) => (
  <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
    {node}
  </NextIntlClientProvider>
)

const render = (locale: 'en' | 'pt' = 'pt') => mount(wrap(locale, <Hero />))

const serverDom = (locale: 'en' | 'pt' = 'pt') => {
  const host = document.createElement('div')
  host.innerHTML = renderToString(wrap(locale, <Hero />))
  document.body.append(host)
  return host
}

const hero = (name = 'Paulo Campos') => screen.getByRole('region', { name })

describe('hero', () => {
  it('tem um h1 só, com o nome inteiro, que nomeia a seção', () => {
    render()
    const headings = within(hero()).getAllByRole('heading')
    expect(headings).toHaveLength(1)
    expect(headings[0].tagName).toBe('H1')
    expect(headings[0].textContent).toBe('Paulo Campos')
    expect(hero().getAttribute('aria-labelledby')).toBe(headings[0].id)
  })

  it('o conteúdo fica num container, que segue a margem e a grade do layout', () => {
    render()
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.parentElement?.classList.contains('page-container')).toBe(true)
  })

  it('a etiqueta traz o nome da seção, sem número, e o japonês marcado com o idioma', () => {
    render()
    const jp = within(hero()).getByText('表紙')
    expect(jp.getAttribute('lang')).toBe('ja')
    const eyebrow = jp.closest('p') as HTMLElement
    expect(eyebrow.textContent).toBe('Home · 表紙')
    expect(eyebrow.compareDocumentPosition(screen.getByRole('heading', { level: 1 }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it.each([
    [
      'pt',
      'Engenheiro de software backend e tech lead.',
      'Construo serviços, nuvem e dispositivos que continuam de pé quando o tráfego dobra, e explico as decisões com calma.',
    ],
    ['en', 'Backend software engineer and tech lead.', en.Home.HeroBody],
  ] as const)('em %s, a linha de apoio e o parágrafo vêm traduzidos', (locale, lead, body) => {
    render(locale)
    expect(screen.getByText(lead).tagName).toBe('P')
    expect(screen.getByText(body).tagName).toBe('P')
  })

  it('a ordem do documento é etiqueta, título, apoio, botões, selo e cena', () => {
    render()
    const region = hero()
    const sequence = [
      within(region).getByText('表紙'),
      screen.getByRole('heading', { level: 1 }),
      screen.getByText(pt.Home.HeroLead),
      screen.getByText(pt.Home.HeroBody),
      screen.getByRole('link', { name: /^Ver projetos/ }),
      screen.getByRole('link', { name: 'ou fale comigo' }),
      screen.getByText(pt.Contact.Status),
      screen.getByRole('img', { name: pt.Home.HeroSceneLabel }),
    ]
    for (let index = 1; index < sequence.length; index += 1) {
      expect(
        sequence[index - 1].compareDocumentPosition(sequence[index]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        String(index),
      ).toBeTruthy()
    }
  })
})

describe('botão e link', () => {
  it('são dois links: o botão principal do componente base vai aos projetos do idioma', () => {
    render()
    const links = within(hero()).getAllByRole('link')
    expect(links).toHaveLength(2)
    const cta = screen.getByRole('link', { name: 'Ver projetos' })
    expect(cta).toBe(links[0])
    expect(cta.getAttribute('href')).toBe('/pt/projetos')
    expect(cta.classList.contains('ui-button')).toBe(true)
    expect(cta.classList.contains('ui-button--primary')).toBe(true)
  })

  it('a seta do botão é decorativa e o botão é magnético', () => {
    render()
    const cta = screen.getByRole('link', { name: 'Ver projetos' })
    const arrow = within(cta).getByText('→')
    expect(isInaccessible(arrow)).toBe(true)
    expect(cta.closest('.magnetic')).toBeTruthy()
    expect(document.querySelectorAll('.magnetic')).toHaveLength(1)
  })

  it('ao lado do botão, o link sublinhado leva ao contato do idioma', () => {
    render()
    const talk = screen.getByRole('link', { name: 'ou fale comigo' })
    expect(talk.getAttribute('href')).toBe('/pt/contato')
    expect(talk.firstElementChild?.tagName).toBe('SPAN')
    expect(talk.firstElementChild?.textContent).toBe('ou fale comigo')
    expect(getComputedStyle(talk).minHeight).toBe('44px')
  })

  it('em inglês os links levam a /en e os textos estão traduzidos', () => {
    render('en')
    expect(screen.getByRole('link', { name: 'See projects' }).getAttribute('href')).toBe(
      '/en/projetos',
    )
    expect(screen.getByRole('link', { name: 'or talk to me' }).getAttribute('href')).toBe(
      '/en/contato',
    )
  })

  it.each([
    ['pt', 'Aberto a conversas · resposta em até 2 dias úteis'],
    ['en', 'Open to conversations · reply within 2 business days'],
  ] as const)(
    'em %s, o selo de status traz o texto da página de Contato e o ponto decorativo',
    (locale, status) => {
      render(locale)
      const badge = screen.getByText(status)
      expect(badge.tagName).toBe('P')
      expect(badge.textContent).toBe(status)
      const dot = badge.firstElementChild as HTMLElement
      expect(dot.textContent).toBe('')
      expect(isInaccessible(dot)).toBe(true)
    },
  )

  it('a Home não guarda cópia do selo nas mensagens', () => {
    expect(pt.Home).not.toHaveProperty('HeroStatus')
    expect(en.Home).not.toHaveProperty('HeroStatus')
  })
})

describe('camadas decorativas', () => {
  it('o fundo pontilhado e o ruído ficam fora do leitor de tela', () => {
    render()
    const [dots, noise] = [...hero().children]
    expect(dots.tagName).toBe('DIV')
    expect(dots.children).toHaveLength(0)
    expect(isInaccessible(dots)).toBe(true)
    expect(noise.tagName.toLowerCase()).toBe('svg')
    expect(noise.querySelector('feTurbulence, feturbulence')).toBeTruthy()
    expect(isInaccessible(noise)).toBe(true)
    expect(noise.getAttribute('focusable')).toBe('false')
  })

  it('a faixa de palavras vem logo depois da seção, decorativa', () => {
    const { container } = render()
    const section = hero()
    expect(container.firstElementChild).toBe(section)
    const marquee = section.nextElementSibling as HTMLElement
    expect(marquee.textContent).toContain('Serviços')
    expect(isInaccessible(marquee)).toBe(true)
  })
})

describe('cena 3D com plano estático', () => {
  it('o SVG estático é a imagem nomeada no idioma da página', () => {
    render()
    expect(screen.getByRole('img', { name: pt.Home.HeroSceneLabel }).tagName.toLowerCase()).toBe(
      'svg',
    )
    expect(pt.Home.HeroSceneLabel).toMatch(/^Cena isométrica/)
  })

  it('em inglês o SVG é nomeado em inglês', () => {
    render('en')
    expect(screen.getByRole('img', { name: en.Home.HeroSceneLabel })).toBeTruthy()
    expect(en.Home.HeroSceneLabel).toMatch(/^Isometric scene/)
  })

  it('no celular só fica o plano estático, sem montar a cena', async () => {
    render()
    expect(screen.getByRole('img', { name: pt.Home.HeroSceneLabel })).toBeTruthy()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByTestId('cena-3d')).toBeNull()
  })

  it('no desktop com WebGL a cena monta por cima do plano estático, fora do leitor de tela', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(min-width: 768px)',
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }))
    render()
    const scene = await screen.findByTestId('cena-3d')
    expect(isInaccessible(scene)).toBe(true)
    expect(screen.getByRole('img', { name: pt.Home.HeroSceneLabel })).toBeTruthy()
  })
})

describe('HTML do servidor', () => {
  it('traz o nome, os textos, os links e o plano estático, sem montar a cena', () => {
    const host = serverDom()
    const view = within(host)
    expect(view.getByRole('heading', { level: 1 }).textContent).toBe('Paulo Campos')
    expect(view.getByText(pt.Home.HeroLead)).toBeTruthy()
    expect(view.getByRole('link', { name: 'Ver projetos' }).getAttribute('href')).toBe(
      '/pt/projetos',
    )
    expect(view.getByRole('img', { name: pt.Home.HeroSceneLabel })).toBeTruthy()
    expect(host.querySelector('canvas')).toBeNull()
    expect(view.queryByTestId('cena-3d')).toBeNull()
    host.remove()
  })

  it('em inglês o plano estático e os links já vêm no idioma', () => {
    const host = serverDom('en')
    const view = within(host)
    expect(view.getByRole('img', { name: en.Home.HeroSceneLabel })).toBeTruthy()
    expect(view.getByRole('link', { name: 'or talk to me' }).getAttribute('href')).toBe(
      '/en/contato',
    )
    host.remove()
  })
})
