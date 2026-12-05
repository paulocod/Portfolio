import { act, fireEvent, render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { en, pt } from '@/messages'
import SiteHeader from './SiteHeader'

const route = vi.hoisted(() => ({ pathname: '/pt' }))

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}))

const tree = (locale: 'pt' | 'en') => (
  <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
    <SiteHeader />
  </NextIntlClientProvider>
)

const render = (locale: 'pt' | 'en' = 'pt', pathname = `/${locale}`) => {
  route.pathname = pathname
  const view = mount(tree(locale))
  const navigate = (next: string) => {
    route.pathname = next
    view.rerender(tree(locale))
  }
  return { ...view, navigate }
}

const phoneWidth = document.createElement('style')
phoneWidth.textContent = '.mobile-menu { display: block !important; }'

beforeEach(() => {
  document.head.append(phoneWidth)
})

afterEach(() => {
  phoneWidth.remove()
  document.documentElement.removeAttribute('data-menu-open')
})

const opener = (name = 'Abrir menu') => screen.getByRole('button', { name })

const dialog = (name = 'Menu principal') => screen.getByRole('dialog', { name })

const isOpen = () => screen.queryByRole('dialog') !== null

const openMenu = async (locale: 'pt' | 'en' = 'pt') => {
  const copy = locale === 'pt' ? pt : en
  await userEvent.click(opener(copy.Layout.MenuOpen))
  return dialog(copy.Layout.MenuLabel)
}

const paths = (svg: Element | null | undefined) =>
  [...(svg?.querySelectorAll('path') ?? [])].map((path) => path.getAttribute('d'))

const menuNav = (panel: HTMLElement, name = 'Principal') =>
  within(panel).getByRole('navigation', { name })

describe('botão que abre o menu', () => {
  it('tem nome, começa fechado e controla o painel pelo id', () => {
    render()
    const button = opener()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
    expect(panel?.getAttribute('role')).toBe('dialog')
    expect(button.className).toBe('ui-icon-button')
  })

  it('o nome segue o idioma', () => {
    render('en')
    expect(opener('Open menu')).toBeTruthy()
  })

  it('o ícone é o hambúrguer de três linhas, decorativo e fora do foco', () => {
    render()
    const icon = opener().querySelector('svg')
    expect(icon?.getAttribute('class')).toBe('menu-icon')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(icon?.getAttribute('focusable')).toBe('false')
    expect(paths(icon)).toEqual(['M4 7h16', 'M4 12h16', 'M4 17h16'])
    expect([...(icon?.querySelectorAll('path') ?? [])].map((path) => path.classList[1])).toEqual([
      'menu-icon__line--top',
      'menu-icon__line--middle',
      'menu-icon__line--bottom',
    ])
  })
})

describe('painel fechado', () => {
  it('é um diálogo modal nomeado, escondido e fora do teclado', () => {
    render()
    expect(screen.queryByRole('dialog')).toBeNull()
    const panel = document.getElementById(opener().getAttribute('aria-controls') ?? '')
    expect(panel?.getAttribute('role')).toBe('dialog')
    expect(panel?.getAttribute('aria-modal')).toBe('true')
    expect(panel?.getAttribute('aria-label')).toBe('Menu principal')
    expect(panel?.hidden).toBe(true)
    expect(document.documentElement.hasAttribute('data-menu-open')).toBe(false)
  })
})

describe('abrir e fechar', () => {
  it('abrir mostra o painel, marca o botão como expandido e leva o foco ao fechar', async () => {
    render()
    const panel = await openMenu()
    expect(opener().getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(within(panel).getByRole('button', { name: 'Fechar menu' }))
    expect(document.documentElement.getAttribute('data-menu-open')).toBe('true')
  })

  it('o botão de fechar esconde o painel e devolve o foco ao que abriu', async () => {
    render()
    const panel = await openMenu()
    await userEvent.click(within(panel).getByRole('button', { name: 'Fechar menu' }))
    expect(isOpen()).toBe(false)
    expect(opener().getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(opener())
    expect(document.documentElement.hasAttribute('data-menu-open')).toBe(false)
  })

  it('o botão de fechar usa as mesmas linhas, na variante que o CSS cruza em X', async () => {
    render()
    const panel = await openMenu()
    const icon = within(panel).getByRole('button', { name: 'Fechar menu' }).querySelector('svg')
    expect(icon?.getAttribute('class')).toBe('menu-icon menu-icon--close')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(paths(icon)).toEqual(['M4 7h16', 'M4 12h16', 'M4 17h16'])
  })
})

describe('teclado', () => {
  it('Escape fecha e devolve o foco ao botão de abrir', async () => {
    render()
    await openMenu()
    await userEvent.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    expect(opener().getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(opener())
  })

  it('Esc, o nome antigo da tecla, também fecha e a tecla fica com o menu', async () => {
    render()
    await openMenu()
    expect(fireEvent.keyDown(document, { key: 'Esc' })).toBe(false)
    expect(isOpen()).toBe(false)
  })

  it('outras teclas não fecham', async () => {
    render()
    await openMenu()
    expect(fireEvent.keyDown(document, { key: 'Enter' })).toBe(true)
    await userEvent.keyboard('a')
    expect(isOpen()).toBe(true)
  })

  it('com o menu fechado, Escape não mexe no foco', async () => {
    render()
    const logo = screen.getAllByRole('link', { name: 'Paulo Campos' })[0]
    logo.focus()
    await userEvent.keyboard('{Escape}')
    expect(document.activeElement).toBe(logo)
  })

  it('depois de fechar, Escape não age mais', async () => {
    render()
    const panel = await openMenu()
    await userEvent.click(within(panel).getByRole('button', { name: 'Fechar menu' }))
    const logo = screen.getAllByRole('link', { name: 'Paulo Campos' })[0]
    logo.focus()
    await userEvent.keyboard('{Escape}')
    expect(document.activeElement).toBe(logo)
  })

  it('Tab no último item volta ao primeiro e Shift+Tab no primeiro vai ao último', async () => {
    render()
    const panel = await openMenu()
    const first = within(panel).getByRole('link', { name: 'Paulo Campos' })
    const last = within(panel).getByRole('button', { name: 'Parar animações' })
    last.focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(first)
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(last)
  })

  it('no meio do painel o Tab segue a ordem normal', async () => {
    render()
    const panel = await openMenu()
    await userEvent.tab()
    expect(document.activeElement).toBe(within(panel).getByRole('link', { name: /^01 Início/ }))
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(within(panel).getByRole('button', { name: 'Fechar menu' }))
  })

  it('com o foco fora do painel, Tab entra pelo primeiro e Shift+Tab pelo último', async () => {
    render()
    const panel = await openMenu()
    const first = within(panel).getByRole('link', { name: 'Paulo Campos' })
    const last = within(panel).getByRole('button', { name: 'Parar animações' })
    ;(document.activeElement as HTMLElement).blur()
    expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(false)
    expect(document.activeElement).toBe(first)
    ;(document.activeElement as HTMLElement).blur()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })
})

describe('itens do menu', () => {
  it('lista a home, os quatro destinos e o contato, numerados e no idioma da página', async () => {
    render('pt', '/pt/projetos')
    const links = within(menuNav(await openMenu())).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/pt',
      '/pt/sobre',
      '/pt/projetos',
      '/pt/experiencia',
      '/pt/journal',
      '/pt/contato',
    ])
    expect(links.map((link) => link.textContent)).toEqual([
      '01 Início',
      '02 Sobre',
      '03 Projetos',
      '04 Experiência',
      '05 Conteúdo',
      '06 Contato →',
    ])
  })

  it('em inglês, a home é "Home", uma vez só, e todos levam a /en', async () => {
    render('en')
    const links = within(menuNav(await openMenu('en'), 'Primary')).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/en',
      '/en/sobre',
      '/en/projetos',
      '/en/experiencia',
      '/en/journal',
      '/en/contato',
    ])
    expect(links[0].textContent).toBe('01 Home')
    expect(links.filter((link) => link.textContent?.endsWith('Home'))).toHaveLength(1)
  })

  it.each([
    ['/pt/projetos', '/pt/projetos'],
    ['/pt/projetos/caso-1', '/pt/projetos'],
    ['/pt', '/pt'],
    ['/pt/contato', '/pt/contato'],
  ])('em %s, só %s leva aria-current', async (pathname, expected) => {
    render('pt', pathname)
    const links = within(menuNav(await openMenu())).getAllByRole('link')
    expect(
      links
        .filter((link) => link.getAttribute('aria-current') === 'page')
        .map((link) => link.getAttribute('href')),
    ).toEqual([expected])
  })

  it('o contato é o único com a classe de chamada', async () => {
    render()
    const cta = within(menuNav(await openMenu()))
      .getAllByRole('link')
      .filter((link) => link.classList.contains('mobile-menu__cta'))
    expect(cta.map((link) => link.getAttribute('href'))).toEqual(['/pt/contato'])
  })

  it('o logo do painel leva à home do idioma', async () => {
    render('en')
    const panel = await openMenu('en')
    expect(within(panel).getByRole('link', { name: 'Paulo Campos' }).getAttribute('href')).toBe(
      '/en',
    )
  })
})

describe('rodapé do painel', () => {
  it('traz o idioma, o tema e a pausa, nessa ordem', async () => {
    render()
    const panel = await openMenu()
    const group = within(panel).getByRole('group', { name: 'Idioma' })
    const theme = within(panel).getByRole('button', { name: 'Tema escuro' })
    const motion = within(panel).getByRole('button', { name: 'Parar animações' })
    expect(
      within(group)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/pt', '/en'])
    expect(group.compareDocumentPosition(theme) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(theme.compareDocumentPosition(motion) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('o sol é decorativo e o japonês não aparece, como no artboard MenuM', async () => {
    render()
    const panel = await openMenu()
    expect(panel.textContent).not.toContain('作品集')
    const sun = panel.querySelector('svg.mobile-menu__sun')
    expect(sun?.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('links fecham o menu', () => {
  it('tocar em qualquer link do painel fecha sem levar o foco ao botão, mesmo na página atual', async () => {
    const stay = (event: Event) => event.preventDefault()
    document.addEventListener('click', stay)
    render()
    const panel = await openMenu()
    const count = within(panel)
      .getAllByRole('link')
      .filter((link) => !link.hasAttribute('hreflang')).length
    expect(count).toBe(7)
    for (let index = 0; index < count; index += 1) {
      const current = await openMenu()
      const link = within(current)
        .getAllByRole('link')
        .filter((item) => !item.hasAttribute('hreflang'))[index]
      await userEvent.click(link)
      expect(isOpen(), link.getAttribute('href') ?? '').toBe(false)
      expect(opener().getAttribute('aria-expanded')).toBe('false')
      expect(document.activeElement).not.toBe(opener())
    }
    document.removeEventListener('click', stay)
  })
})

describe('fechamento automático', () => {
  it('fecha ao navegar para outra página', async () => {
    const { navigate } = render('pt', '/pt')
    await openMenu()
    navigate('/pt')
    expect(isOpen()).toBe(true)
    navigate('/pt/sobre')
    expect(isOpen()).toBe(false)
  })

  it('a navegação com o menu fechado não abre nada, e o menu reabre depois', async () => {
    const { navigate } = render('pt', '/pt')
    navigate('/pt/sobre')
    expect(isOpen()).toBe(false)
    await openMenu()
    expect(isOpen()).toBe(true)
  })

  const desktop = () => {
    const listeners = new Set<() => void>()
    const state = { matches: false }
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return query === '(min-width: 1024px)' ? state.matches : false
      },
      media: query,
      addEventListener: (_: string, listener: () => void) => {
        if (query === '(min-width: 1024px)') listeners.add(listener)
      },
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }))
    return {
      listeners,
      widen: (matches: boolean) => {
        state.matches = matches
        act(() => {
          for (const listener of [...listeners]) listener()
        })
      },
    }
  }

  it('fecha ao chegar à largura do desktop e passa o foco do painel ao logo do cabeçalho', async () => {
    const media = desktop()
    render()
    await openMenu()
    expect(media.listeners.size).toBe(1)
    media.widen(false)
    expect(isOpen()).toBe(true)
    media.widen(true)
    expect(isOpen()).toBe(false)
    const logo = screen.getByRole('banner').querySelector('.site-header__bar > .site-logo')
    expect(document.activeElement).toBe(logo)
    expect(media.listeners.size).toBe(0)
  })

  it('se o foco não estava no painel, fechar pela largura não o move', async () => {
    const media = desktop()
    render()
    await openMenu()
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    media.widen(true)
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })
})

describe('no cabeçalho', () => {
  it('o menu fica na barra principal, depois do nav horizontal', () => {
    render()
    const banner = screen.getByRole('banner')
    const nav = within(banner).getByRole('navigation', { name: 'Principal' })
    expect(nav.compareDocumentPosition(opener()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(banner.contains(opener())).toBe(true)
  })
})
