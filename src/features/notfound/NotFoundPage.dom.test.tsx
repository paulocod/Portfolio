import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import NotFoundPage from './NotFoundPage'

const render = (locale: 'en' | 'pt', glitchClassName?: string) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage glitchClassName={glitchClassName} />
    </NextIntlClientProvider>,
  )

const section = () => screen.getByRole('region', { name: pt.NotFound.Heading })

describe('página 404 em português', () => {
  it('tem um h1 só, com a mensagem, e a seção é nomeada por ele', () => {
    render('pt', 'fonte-teste')
    const headings = screen.getAllByRole('heading')
    expect(headings).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Essa página saiu do mapa.')
    expect(section().getAttribute('aria-labelledby')).toBe(
      screen.getByRole('heading', { level: 1 }).id,
    )
  })

  it('a etiqueta diz o erro e repete no outro idioma marcando o lang', () => {
    const { container } = render('pt')
    expect(container.textContent).toContain('Erro 404 · página não encontrada / page not found')
    const alt = within(section()).getByText('page not found')
    expect(alt.getAttribute('lang')).toBe('en')
    const wrapper = alt.parentElement as HTMLElement
    expect(wrapper.textContent).toBe(' / page not found')
    expect(wrapper.parentElement?.tagName).toBe('P')
  })

  it('traz o apoio, o botão principal para os projetos e, depois, o link para a Home', () => {
    const { container } = render('pt')
    expect(container.textContent).toContain(
      'O endereço não existe ou mudou de lugar. Volte para o começo ou veja os projetos.',
    )
    const links = within(section()).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt/projetos', '/pt'])
    expect(links[0].className).toBe('ui-button ui-button--primary')
    expect(screen.getByRole('link', { name: /^Ver projetos/ })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'Ver projetos' })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'ou voltar à Home' })).toBe(links[1])
    expect(links[1].textContent).toBe('ou voltar à Home')
  })

  it('não declara landmarks próprios nem alerta', () => {
    render('pt')
    for (const role of ['main', 'banner', 'contentinfo', 'navigation', 'alert'] as const) {
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    }
  })
})

describe('página 404 em inglês', () => {
  it('traduz a mensagem, a etiqueta e as ações, com rotas em /en', () => {
    const { container } = render('en')
    const page = screen.getByRole('region', { name: 'That page fell off the map.' })
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'That page fell off the map.',
    )
    expect(container.textContent).toContain('Error 404 · page not found / página não encontrada')
    expect(within(page).getByText('página não encontrada').getAttribute('lang')).toBe('pt')
    const links = within(page).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/en/projetos', '/en'])
    expect(screen.getByRole('link', { name: 'See projects' })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'or back to Home' })).toBe(links[1])
  })
})

describe('título e metadados da 404', () => {
  it.each([
    ['pt', 'Página não encontrada · Paulo Campos'],
    ['en', 'Page not found · Paulo Campos'],
  ] as const)(
    'em %s, o título diz que a página não foi encontrada, uma vez só',
    (locale, title) => {
      render(locale)
      expect(document.title).toBe(title)
      expect(document.querySelectorAll('title')).toHaveLength(1)
    },
  )

  it.each(['pt', 'en'] as const)('em %s, traz a descrição do idioma e não é indexada', (locale) => {
    render(locale)
    const description = (locale === 'pt' ? pt : en).Seo.Descriptions.notFound
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      description,
    )
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
  })
})
