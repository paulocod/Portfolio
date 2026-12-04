import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createTranslator } from 'next-intl'
import type { ReactElement, ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import RootLayout, { generateStaticParams } from '@/app/[locale]/layout'
import { en, pt } from '@/messages'

const route = vi.hoisted(() => ({ locale: 'pt' as 'pt' | 'en' }))

vi.mock('@/components/layout/fonts', () => ({ fontVariableClasses: 'fontes-teste' }))
vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }))
vi.mock('@vercel/speed-insights/next', () => ({ SpeedInsights: () => null }))

vi.mock('next/navigation', () => ({
  usePathname: () => `/${route.locale}`,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))

vi.mock('next-intl/server', async () => {
  const { pt: ptMessages, en: enMessages } = await import('@/messages')
  return {
    setRequestLocale: vi.fn(),
    getTranslations: async ({ locale, namespace }: { locale: string; namespace: 'Layout' }) =>
      createTranslator({
        locale,
        messages: locale === 'pt' ? ptMessages : enMessages,
        namespace,
      }),
  }
})

vi.mock('next-intl', async (original) => {
  const actual = await original<typeof import('next-intl')>()
  const { pt: ptMessages, en: enMessages } = await import('@/messages')
  return {
    ...actual,
    NextIntlClientProvider: ({ children }: { children: ReactNode }) => (
      <actual.NextIntlClientProvider
        locale={route.locale}
        messages={route.locale === 'pt' ? ptMessages : enMessages}
      >
        {children}
      </actual.NextIntlClientProvider>
    ),
  }
})

const PAGE = 'conteúdo da página'

const layout = async (locale: string) =>
  (await RootLayout({
    children: <p>{PAGE}</p>,
    params: Promise.resolve({ locale }),
  })) as ReactElement<{ children: ReactNode; lang: string; dir: string; className: string }>

const mount = async (locale: 'pt' | 'en' = 'pt') => {
  route.locale = locale
  const html = await layout(locale)
  const [, body] = html.props.children as ReactElement<{ children: ReactNode }>[]
  render(body.props.children as ReactElement)
  return html
}

describe('ordem do layout raiz', () => {
  it('o skip link é o primeiro focável e leva ao main, que recebe foco programático', async () => {
    await mount('pt')
    await userEvent.tab()
    const skip = document.activeElement as HTMLAnchorElement
    expect(skip.textContent).toBe('Pular para o conteúdo principal')
    expect(skip.getAttribute('href')).toBe('#main-content')
    const main = screen.getByRole('main')
    expect(main.id).toBe('main-content')
    expect(main.getAttribute('tabindex')).toBe('-1')
  })

  it('o texto do skip link segue o idioma', async () => {
    await mount('en')
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe(en.Layout.SkipLink)
  })

  it('cabeçalho, conteúdo e rodapé vêm nessa ordem, depois do skip link', async () => {
    await mount('pt')
    const skip = screen.getByRole('link', { name: pt.Layout.SkipLink })
    const order = [
      skip,
      screen.getByRole('banner'),
      screen.getByRole('main'),
      screen.getByRole('contentinfo'),
    ]
    for (let index = 1; index < order.length; index += 1) {
      expect(
        order[index - 1].compareDocumentPosition(order[index]) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    }
    expect(within(screen.getByRole('main')).getByText(PAGE)).toBeTruthy()
    expect(screen.getByRole('main').contains(screen.getByRole('contentinfo'))).toBe(false)
    expect(screen.getByRole('main').contains(screen.getByRole('banner'))).toBe(false)
    const footerNav = within(screen.getByRole('contentinfo')).getByRole('navigation', {
      name: 'Rodapé',
    })
    expect(within(footerNav).getAllByRole('link')[1].getAttribute('href')).toBe('/pt/sobre')
  })
})

describe('landmarks únicos', () => {
  it('um banner, um main e um contentinfo, com a página dentro do main', async () => {
    await mount('pt')
    expect(screen.getAllByRole('banner')).toHaveLength(1)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1)
  })

  it('cabeçalho e rodapé seguem o idioma da rota', async () => {
    await mount('en')
    expect(
      within(screen.getByRole('banner')).getByRole('navigation', { name: 'Primary' }),
    ).toBeTruthy()
    expect(
      within(screen.getByRole('contentinfo')).getByRole('navigation', { name: 'Footer' }),
    ).toBeTruthy()
    const footerNav = within(screen.getByRole('contentinfo')).getByRole('navigation', {
      name: 'Footer',
    })
    expect(within(footerNav).getAllByRole('link')[1].getAttribute('href')).toBe('/en/sobre')
  })

  it('o botão de voltar ao topo, o cursor e a cortina ficam fora do main e depois do rodapé', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(pointer: fine)',
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    await mount('pt')
    const main = screen.getByRole('main')
    const footer = screen.getByRole('contentinfo')
    const top = document.querySelector(`button[aria-label="${pt.Layout.BackToTop}"]`)
    const cursor = document.querySelector('.cursor')
    const curtain = document.querySelector('.page-curtain')
    for (const element of [top, cursor, curtain]) {
      expect(element).not.toBeNull()
      expect(main.contains(element)).toBe(false)
      expect(
        footer.compareDocumentPosition(element as Element) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    }
  })
})

describe('documento', () => {
  it('o html declara o idioma, a direção e as variáveis das fontes', async () => {
    const html = await layout('en')
    expect(html.type).toBe('html')
    expect(html.props.lang).toBe('en')
    expect(html.props.dir).toBe('ltr')
    expect(html.props.className).toBe('fontes-teste')
  })

  it('o head leva um script só, com tema, reveal e movimento nessa ordem', async () => {
    const html = await layout('pt')
    const [head] = html.props.children as ReactElement<{ children: ReactNode }>[]
    expect(head.type).toBe('head')
    const script = head.props.children as ReactElement<{
      dangerouslySetInnerHTML: { __html: string }
    }>
    expect(script.type).toBe('script')
    const { themeBootScript } = await import('@/lib/theme/theme')
    const { revealBootScript } = await import('@/lib/reveal/boot')
    const { motionBootScript } = await import('@/lib/motion/motion')
    expect(script.props.dangerouslySetInnerHTML.__html).toBe(
      `${themeBootScript};${revealBootScript};${motionBootScript}`,
    )
  })

  it('idioma que o site não tem cai no 404', async () => {
    await expect(layout('fr')).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('gera uma rota estática por idioma', () => {
    expect(generateStaticParams()).toEqual([{ locale: 'en' }, { locale: 'pt' }])
  })
})
