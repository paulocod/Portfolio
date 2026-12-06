import { fireEvent, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import SiteHeader from './SiteHeader'

const route = vi.hoisted(() => ({ pathname: '/pt' }))

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}))

type Locale = 'pt' | 'en'

const render = (locale: string, pathname: string) => {
  route.pathname = pathname
  return mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <SiteHeader />
    </NextIntlClientProvider>,
  )
}

const messages = (locale: Locale) => (locale === 'pt' ? pt : en)

const primaryNav = (locale: Locale = 'pt') =>
  screen.getByRole('navigation', { name: messages(locale).Layout.NavLabel })

const pageLinks = (locale: Locale = 'pt') => {
  const group = within(primaryNav(locale)).getByRole('group', {
    name: messages(locale).Layout.Language,
  })
  return within(primaryNav(locale))
    .getAllByRole('link')
    .filter((link) => !group.contains(link))
}

const current = (locale: Locale = 'pt') =>
  pageLinks(locale)
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map((link) => link.getAttribute('href'))

const nameOf = (element: Element) =>
  element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''

beforeEach(() => {
  route.pathname = '/pt'
})

describe('landmarks do cabeçalho', () => {
  it('é um banner com um nav principal rotulado no idioma da página', () => {
    const { unmount } = render('pt', '/pt')
    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('navigation', { name: 'Principal' })).toBeTruthy()
    unmount()
    render('en', '/en')
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeTruthy()
  })

  it('não tem a faixa de cima com o cargo', () => {
    const { container } = render('pt', '/pt')
    expect(container.textContent).not.toContain('Backend / Software Engineer')
  })
})

describe('ordem do nav principal', () => {
  it('links, idioma, tema, pausa e o CTA, nessa ordem', () => {
    render('pt', '/pt')
    const order = [...primaryNav().querySelectorAll('a, button')].map(nameOf)
    expect(order).toEqual([
      'Início',
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'PT, Português',
      'EN, English',
      'Tema escuro',
      'Parar animações',
      'Contato →',
    ])
  })

  it('o tema vem depois do idioma e antes da pausa, como botões de alternância', () => {
    render('en', '/en')
    const nav = primaryNav('en')
    const english = within(nav).getByRole('link', { name: 'EN, English' })
    const theme = within(nav).getByRole('button', { name: 'Dark theme' })
    const motion = within(nav).getByRole('button', { name: 'Stop animations' })
    expect(english.compareDocumentPosition(theme) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(theme.compareDocumentPosition(motion) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(theme.hasAttribute('aria-pressed')).toBe(true)
    expect(motion.hasAttribute('aria-pressed')).toBe(true)
  })
})

describe('menu', () => {
  it('tem seis destinos, do Início ao contato, no idioma da página', () => {
    const { unmount } = render('pt', '/pt')
    expect(pageLinks().map((link) => link.getAttribute('href'))).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
    ])
    unmount()
    render('en', '/en')
    expect(pageLinks('en').map((link) => link.getAttribute('href'))).toEqual([
      '/en',
      '/en/sobre',
      '/en/projetos',
      '/en/experiencia',
      '/en/journal',
      '/en/contato',
    ])
  })

  it('mostra só o rótulo do design, sem numeração, e a seta do CTA fica fora do nome', () => {
    const { unmount } = render('pt', '/pt')
    expect(pageLinks().map((link) => link.textContent)).toEqual([
      'Início',
      'Sobre',
      'Projetos',
      'Experiência',
      'Conteúdo',
      'Contato →',
    ])
    expect(within(primaryNav()).getByRole('link', { name: 'Contato' })).toBeTruthy()
    unmount()
    render('en', '/en')
    expect(pageLinks('en').map((link) => link.textContent)).toEqual([
      'Home',
      'About',
      'Projects',
      'Experience',
      'Journal',
      'Contact →',
    ])
  })

  it('o CTA é o contato, um link chapado sem o botão magnético', () => {
    const { container } = render('pt', '/pt')
    const cta = pageLinks().at(-1)
    expect(cta?.dataset.variant).toBe('cta')
    expect(cta?.getAttribute('href')).toBe('/pt/contato')
    expect(container.querySelector('[data-magnetic]')).toBeNull()
  })
})

describe('item ativo', () => {
  it.each([
    ['/pt', ['/pt']],
    ['/pt/sobre', ['/pt/sobre']],
    ['/pt/journal', ['/pt/journal']],
    ['/pt/projetos/caso-1', ['/pt/projetos']],
    ['/pt/contato', ['/pt/contato']],
    ['/pt/qualquer-coisa', []],
  ])('em %s, aria-current=page fica só em %j', (pathname, expected) => {
    render('pt', pathname)
    expect(current()).toEqual(expected)
  })
})

describe('logo', () => {
  it('leva à home do idioma, com o nome, sem duplicar a marca de página atual', () => {
    render('pt', '/pt')
    const logo = within(screen.getByRole('banner')).getAllByRole('link', {
      name: 'Paulo Campos',
    })[0]
    expect(logo.getAttribute('href')).toBe('/pt')
    expect(logo.hasAttribute('aria-current')).toBe(false)
    expect(primaryNav().contains(logo)).toBe(false)
  })
})

describe('idioma', () => {
  it('é um grupo rotulado dentro do nav principal, não outro nav', () => {
    const { unmount } = render('pt', '/pt')
    const group = within(primaryNav()).getByRole('group', { name: 'Idioma' })
    expect(group.closest('nav')).toBe(primaryNav())
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
    unmount()
    render('en', '/en')
    expect(within(primaryNav('en')).getByRole('group', { name: 'Language' })).toBeTruthy()
  })

  it('são dois links para a mesma página no outro idioma, com hreflang e o atual marcado', () => {
    render('pt', '/pt/projetos')
    const group = screen.getByRole('group', { name: 'Idioma' })
    const links = within(group).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt/projetos', '/en/projetos'])
    expect(links.map((link) => link.getAttribute('hreflang'))).toEqual(['pt', 'en'])
    expect(links.map((link) => link.getAttribute('lang'))).toEqual(['pt', 'en'])
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual(['true', null])
  })

  it('o atual em inglês é o EN', () => {
    render('en', '/en/sobre')
    const links = within(screen.getByRole('group', { name: 'Language' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt/sobre', '/en/sobre'])
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([null, 'true'])
  })

  it('ficam fora da cortina de página, porque trocar de idioma recarrega a página', () => {
    render('pt', '/pt')
    for (const link of within(screen.getByRole('group', { name: 'Idioma' })).getAllByRole('link'))
      expect(link.getAttribute('data-transition')).toBe('off')
  })

  it('o nome acessível de cada link começa pelo texto visível', () => {
    render('pt', '/pt')
    for (const link of within(screen.getByRole('group', { name: 'Idioma' })).getAllByRole('link')) {
      expect(link.textContent).toMatch(/^(PT|EN)$/)
      expect(nameOf(link).startsWith(`${link.textContent}, `)).toBe(true)
    }
  })

  it('o clique simples fica com a página, que recarrega no outro idioma; com tecla modificadora o navegador segue', () => {
    render('pt', '/pt')
    const group = screen.getByRole('group', { name: 'Idioma' })
    const english = within(group).getByRole('link', { name: 'EN, English' })
    const portuguese = within(group).getByRole('link', { name: 'PT, Português' })
    expect(fireEvent.click(portuguese)).toBe(false)
    for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])
      expect(fireEvent.click(english, { [modifier]: true }), modifier).toBe(true)
    expect(fireEvent.click(english, { button: 1 })).toBe(true)
  })
})

describe('o componente que lê a rota', () => {
  it('usa o caminho da rota para o item ativo e para o seletor de idioma', () => {
    render('en', '/en/experiencia')
    expect(current('en')).toEqual(['/en/experiencia'])
    const links = within(screen.getByRole('group', { name: 'Language' })).getAllByRole('link')
    expect(links[0].getAttribute('href')).toBe('/pt/experiencia')
  })

  it('com um idioma que o site não tem, cai no idioma padrão', () => {
    render('fr', '/fr')
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeTruthy()
    expect(pageLinks('en')[0].getAttribute('href')).toBe('/en')
  })
})
